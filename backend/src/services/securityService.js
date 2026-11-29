// Security Service: Business logic for Securities & Cross-Holding ownership
import prisma from '../prisma.js';
import { formatSecurity, toNumber, formatDate } from '../utils/formatters.js';
import { extractFundFamilyName } from '../utils/fundGrouping.js';

// Relative reporting-period policy constants
const CURRENT_PERIOD_WINDOW_DAYS = 90;
let cachedLatestReportingDate = null;
let lastCacheTimestamp = 0;
const CACHE_TTL_MS = 60 * 1000; // 1 minute in-memory cache

/**
 * Returns the latest statutory portfolio reporting date recorded across all funds in the system.
 * Future-safe: dynamically tracks the latest available disclosure date without calendar-year hardcoding.
 * Supports optional referenceDate override for testing future-year boundary conditions.
 */
export async function getLatestSystemReportingDate(referenceDate = null) {
  if (referenceDate) {
    return new Date(referenceDate);
  }
  const now = Date.now();
  if (cachedLatestReportingDate && (now - lastCacheTimestamp < CACHE_TTL_MS)) {
    return cachedLatestReportingDate;
  }
  const latestHolding = await prisma.fundHolding.findFirst({
    orderBy: { portfolioMonth: 'desc' },
    select: { portfolioMonth: true },
  });
  if (latestHolding?.portfolioMonth) {
    cachedLatestReportingDate = new Date(latestHolding.portfolioMonth);
    lastCacheTimestamp = now;
  }
  return cachedLatestReportingDate;
}

export async function getSecurityByIsin(isinInput, options = {}) {
  if (!isinInput || !isinInput.trim()) {
    return null;
  }

  const isin = isinInput.trim().toUpperCase();

  // Find the security
  const security = await prisma.security.findUnique({
    where: { isin },
  });

  if (!security) {
    return null;
  }

  // Determine dynamic reporting horizon: disclosures within 90 days of the latest system reporting date are current
  const systemLatestReportingDate = await getLatestSystemReportingDate(options.referenceDate);
  const cutoffDate = systemLatestReportingDate
    ? new Date(systemLatestReportingDate.getTime() - CURRENT_PERIOD_WINDOW_DAYS * 24 * 60 * 60 * 1000)
    : null;

  // Find all fund holdings for this security
  // We want the holdings corresponding to each mutual fund's latest portfolio month
  const rawHoldings = await prisma.fundHolding.findMany({
    where: {
      securityId: security.id,
    },
    include: {
      mutualFund: {
        include: {
          amc: true,
        },
      },
    },
    orderBy: [
      { marketValueInInr: 'desc' },
      { percentageOfNav: 'desc' },
    ],
  });

  // Group by mutual fund to keep the latest snapshot if multiple months exist
  const latestByFund = new Map();

  for (const h of rawHoldings) {
    const fundId = h.mutualFundId;
    const existing = latestByFund.get(fundId);
    if (!existing || new Date(h.portfolioMonth) > new Date(existing.portfolioMonth)) {
      latestByFund.set(fundId, h);
    }
  }

  let totalMarketValueInInr = 0;
  let totalQuantity = 0;
  let hasQuantity = false;

  let currentMarketValueInInr = 0;
  let currentQuantity = 0;
  const currentFamilyKeys = new Set();
  const currentFamilyMarketValueMap = new Map();

  let historicalMarketValueInInr = 0;
  let historicalQuantity = 0;
  const historicalFamilyKeys = new Set();
  const historicalFamilyMarketValueMap = new Map();

  const distinctFamilyKeys = new Set();
  const familyMarketValueMap = new Map();

  const holdingFunds = Array.from(latestByFund.values())
    .map((h) => {
      const fund = h.mutualFund;
      const mktVal = toNumber(h.marketValueInInr) || 0;
      const qty = toNumber(h.quantity);
      const pctNav = toNumber(h.percentageOfNav) || 0;
      // Future-safe dynamic classification: current if within relative 90-day window
      const isCurrent = Boolean(
        h.portfolioMonth && cutoffDate && new Date(h.portfolioMonth) >= cutoffDate
      );

      const famKey = `${fund.amc?.id || ''}:::${extractFundFamilyName(fund.schemeName).toLowerCase()}`;
      distinctFamilyKeys.add(famKey);

      // De-duplicate market value across Direct/Regular companion plans to prevent double-counting shared corpus
      if (!familyMarketValueMap.has(famKey)) {
        familyMarketValueMap.set(famKey, mktVal);
        totalMarketValueInInr += mktVal;
        if (qty !== null) {
          totalQuantity += qty;
          hasQuantity = true;
        }
      }

      if (isCurrent) {
        currentFamilyKeys.add(famKey);
        if (!currentFamilyMarketValueMap.has(famKey)) {
          currentFamilyMarketValueMap.set(famKey, mktVal);
          currentMarketValueInInr += mktVal;
          if (qty !== null) currentQuantity += qty;
        }
      } else {
        historicalFamilyKeys.add(famKey);
        if (!historicalFamilyMarketValueMap.has(famKey)) {
          historicalFamilyMarketValueMap.set(famKey, mktVal);
          historicalMarketValueInInr += mktVal;
          if (qty !== null) historicalQuantity += qty;
        }
      }

      return {
        holdingId: h.id,
        fundId: fund.id,
        schemeCode: fund.schemeCode,
        isin: fund.isin,
        schemeName: fund.schemeName,
        planType: fund.planType,
        optionType: fund.optionType,
        amc: fund.amc
          ? {
              id: fund.amc.id,
              code: fund.amc.code,
              name: fund.amc.name,
            }
          : null,
        category: fund.category,
        portfolioMonth: formatDate(h.portfolioMonth),
        quantity: qty,
        marketValueInInr: mktVal,
        marketValueCrores: Number((mktVal / 10000000).toFixed(4)),
        percentageOfNav: pctNav,
        isCurrentPeriod: Boolean(isCurrent),
      };
    })
    .sort((a, b) => b.marketValueInInr - a.marketValueInInr);

  const latestReportingMonth = holdingFunds.reduce(
    (max, h) => (!max || h.portfolioMonth > max ? h.portfolioMonth : max),
    null
  );

  const isCurrentPeriod = Boolean(
    latestReportingMonth && cutoffDate && new Date(latestReportingMonth) >= cutoffDate
  );

  const classification = holdingFunds.length === 0
    ? 'NO_HOLDINGS_RECORDED'
    : (currentFamilyKeys.size > 0 && historicalFamilyKeys.size > 0
      ? 'MULTI_PERIOD_DISCLOSURE'
      : (currentFamilyKeys.size > 0 ? 'CURRENT_PERIOD_VERIFIED' : 'HISTORICAL_DISCLOSURE_ONLY'));

  return {
    security: formatSecurity(security),
    summary: {
      totalFundsHolding: holdingFunds.length,
      totalDistinctFundFamilies: distinctFamilyKeys.size,
      totalSchemesHolding: holdingFunds.length,
      totalMarketValueInInr,
      totalMarketValueCrores: Number((totalMarketValueInInr / 10000000).toFixed(4)),
      totalQuantity: hasQuantity ? totalQuantity : null,
      portfolioMonth: latestReportingMonth || null,
      latestPortfolioMonth: latestReportingMonth || null,
      isCurrentPeriodVerified: Boolean(isCurrentPeriod),
      reportingPeriodClassification: classification,
      reportingMonths: Array.from(new Set(holdingFunds.map((h) => h.portfolioMonth))).sort().reverse(),
      currentPeriod: {
        totalFundsHolding: holdingFunds.filter((h) => h.isCurrentPeriod).length,
        totalDistinctFundFamilies: currentFamilyKeys.size,
        totalMarketValueInInr: currentMarketValueInInr,
        totalMarketValueCrores: Number((currentMarketValueInInr / 10000000).toFixed(4)),
        totalQuantity: currentQuantity,
      },
      historicalBaseline: {
        totalFundsHolding: holdingFunds.filter((h) => !h.isCurrentPeriod).length,
        totalDistinctFundFamilies: historicalFamilyKeys.size,
        totalMarketValueInInr: historicalMarketValueInInr,
        totalMarketValueCrores: Number((historicalMarketValueInInr / 10000000).toFixed(4)),
        totalQuantity: historicalQuantity,
      },
    },
    holdingFunds,
  };
}

/**
 * Searches and lists securities with cross-holding aggregated statistics.
 */
export async function getSecurities({
  search = '',
  assetType = null,
  limit = 25,
  page = 1,
  sortBy = 'funds_count',
  sortOrder = 'desc',
} = {}) {
  const safePage = Math.max(1, parseInt(page, 10) || 1);
  const safeLimit = Math.min(100, Math.max(1, parseInt(limit, 10) || 25));
  const skip = (safePage - 1) * safeLimit;

  const where = {};

  if (assetType && ['EQUITY', 'DEBT', 'CASH_EQUIVALENT', 'MUTUAL_FUND_UNIT'].includes(assetType)) {
    where.assetType = assetType;
  }

  if (search && search.trim()) {
    const q = search.trim();
    where.OR = [
      { name: { contains: q, mode: 'insensitive' } },
      { isin: { contains: q, mode: 'insensitive' } },
      { ticker: { contains: q, mode: 'insensitive' } },
      { sector: { contains: q, mode: 'insensitive' } },
    ];
  }

  let prismaOrderBy = { fundHoldings: { _count: 'desc' } };
  if (sortBy === 'name') {
    prismaOrderBy = { name: sortOrder === 'desc' ? 'desc' : 'asc' };
  } else if (sortBy === 'isin') {
    prismaOrderBy = { isin: sortOrder === 'desc' ? 'desc' : 'asc' };
  } else if (sortBy === 'funds_count') {
    prismaOrderBy = { fundHoldings: { _count: sortOrder === 'asc' ? 'asc' : 'desc' } };
  }

  const [total, rawSecurities] = await Promise.all([
    prisma.security.count({ where }),
    prisma.security.findMany({
      where,
      include: {
        _count: {
          select: { fundHoldings: true },
        },
        fundHoldings: {
          select: {
            marketValueInInr: true,
          },
        },
      },
      skip,
      take: safeLimit,
      orderBy: prismaOrderBy,
    }),
  ]);

  // Compute aggregated funds count and total market value
  const securities = rawSecurities.map((s) => {
    const totalHoldingValue = s.fundHoldings.reduce(
      (sum, h) => sum + (toNumber(h.marketValueInInr) || 0),
      0
    );
    const formatted = formatSecurity(s);
    return {
      ...formatted,
      fundsCount: s._count.fundHoldings,
      totalMarketValueInInr: totalHoldingValue,
      totalMarketValueCrores: Number((totalHoldingValue / 10000000).toFixed(4)),
    };
  });

  // Apply sorting if requested
  if (sortBy === 'funds_count') {
    securities.sort((a, b) =>
      sortOrder === 'asc' ? a.fundsCount - b.fundsCount : b.fundsCount - a.fundsCount
    );
  } else if (sortBy === 'market_value') {
    securities.sort((a, b) =>
      sortOrder === 'asc'
        ? a.totalMarketValueInInr - b.totalMarketValueInInr
        : b.totalMarketValueInInr - a.totalMarketValueInInr
    );
  } else if (sortBy === 'name') {
    securities.sort((a, b) =>
      sortOrder === 'desc' ? b.name.localeCompare(a.name) : a.name.localeCompare(b.name)
    );
  }

  return {
    securities,
    pagination: {
      total,
      page: safePage,
      limit: safeLimit,
      totalPages: Math.ceil(total / safeLimit) || 1,
      hasNext: safePage * safeLimit < total,
      hasPrev: safePage > 1,
    },
  };
}
