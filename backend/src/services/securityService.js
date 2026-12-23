// Security Service: Business logic for Securities & Cross-Holding ownership
import prisma from '../prisma.js';
import { formatSecurity, toNumber, formatDate } from '../utils/formatters.js';

export async function getSecurityByIsin(isinInput) {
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

  const holdingFunds = Array.from(latestByFund.values())
    .map((h) => {
      const fund = h.mutualFund;
      const mktVal = toNumber(h.marketValueInInr) || 0;
      const qty = toNumber(h.quantity);
      const pctNav = toNumber(h.percentageOfNav) || 0;

      totalMarketValueInInr += mktVal;
      if (qty !== null) {
        totalQuantity += qty;
        hasQuantity = true;
      }

      return {
        holdingId: h.id,
        fundId: fund.id,
        schemeCode: fund.schemeCode,
        schemeName: fund.schemeName,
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
      };
    })
    .sort((a, b) => b.marketValueInInr - a.marketValueInInr);

  return {
    security: formatSecurity(security),
    summary: {
      totalFundsHolding: holdingFunds.length,
      totalMarketValueInInr,
      totalMarketValueCrores: Number((totalMarketValueInInr / 10000000).toFixed(4)),
      totalQuantity: hasQuantity ? totalQuantity : null,
      portfolioMonth: holdingFunds.length > 0 ? holdingFunds[0].portfolioMonth : null,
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

  let total = 0;
  let rawSecurities = [];

  if (sortBy === 'market_value') {
    const conditions = [];
    const params = [];
    if (where.assetType) {
      params.push(where.assetType);
      conditions.push(`s.asset_type = $${params.length}::"AssetType"`);
    }
    if (search && search.trim()) {
      params.push(`%${search.trim()}%`);
      const idx = params.length;
      conditions.push(
        `(s.name ILIKE $${idx} OR s.isin ILIKE $${idx} OR COALESCE(s.ticker, '') ILIKE $${idx} OR COALESCE(s.sector, '') ILIKE $${idx})`
      );
    }
    const whereSql = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const orderDir = sortOrder === 'asc' ? 'ASC' : 'DESC';

    const countRows = await prisma.$queryRawUnsafe(
      `SELECT COUNT(*)::int AS cnt FROM securities s ${whereSql}`,
      ...params
    );
    total = countRows[0]?.cnt || 0;

    const idRows = await prisma.$queryRawUnsafe(
      `SELECT s.id
       FROM securities s
       LEFT JOIN fund_holdings fh ON fh.security_id = s.id
       ${whereSql}
       GROUP BY s.id
       ORDER BY COALESCE(SUM(fh.market_value_in_inr), 0) ${orderDir}, s.id ASC
       LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
      ...params,
      safeLimit,
      skip
    );
    const orderedIds = idRows.map((r) => r.id);
    if (orderedIds.length > 0) {
      const fetched = await prisma.security.findMany({
        where: { id: { in: orderedIds } },
        include: {
          _count: { select: { fundHoldings: true } },
          fundHoldings: { select: { marketValueInInr: true } },
        },
      });
      const orderIndex = new Map(orderedIds.map((id, idx) => [id, idx]));
      rawSecurities = fetched.sort((a, b) => orderIndex.get(a.id) - orderIndex.get(b.id));
    }
  } else {
    let prismaOrderBy = { fundHoldings: { _count: 'desc' } };
    if (sortBy === 'name') {
      prismaOrderBy = { name: sortOrder === 'desc' ? 'desc' : 'asc' };
    } else if (sortBy === 'isin') {
      prismaOrderBy = { isin: sortOrder === 'desc' ? 'desc' : 'asc' };
    } else if (sortBy === 'funds_count') {
      prismaOrderBy = { fundHoldings: { _count: sortOrder === 'asc' ? 'asc' : 'desc' } };
    }

    [total, rawSecurities] = await Promise.all([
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
  }

  // Compute aggregated funds count and total market value (preserving SQL ordering)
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
