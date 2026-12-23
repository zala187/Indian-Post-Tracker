// Fund Service: Business logic for Mutual Funds
import prisma from '../prisma.js';
import { Prisma } from '@prisma/client';
import { formatFund, toNumber, formatDate } from '../utils/formatters.js';

const SORT_FIELD_MAP = {
  family_aum: 'family_aum',
  aum: 'aumCrores',
  expense_ratio: 'expenseRatio',
  name: 'schemeName',
  nav: 'latestNav',
  code: 'schemeCode',
};

const ASSET_TYPE_LABELS = {
  EQUITY: 'Equity / Stocks',
  DEBT: 'Debt & Bonds',
  CASH_EQUIVALENT: 'Cash & Cash Equivalents',
  MUTUAL_FUND_UNIT: 'Underlying Mutual Funds (FoF)',
};

/**
 * Safely resolves fund IDs ordered by true scheme-family AUM.
 * Evaluates the shared umbrella scheme corpus across all companion plans
 * so that plans without independently reported AUM are correctly sorted
 * alongside their primary family scheme.
 */
async function getFamilyAumOrderedIds(query, sortOrder, skip, limit) {
  const conditions = [];

  if (query.search && query.search.trim()) {
    const s = `%${query.search.trim()}%`;
    conditions.push(Prisma.sql`(m.scheme_name ILIKE ${s} OR m.scheme_code ILIKE ${s} OR m.isin ILIKE ${s} OR a.name ILIKE ${s} OR a.code ILIKE ${s})`);
  }

  if (query.amc && query.amc.trim()) {
    const amc = query.amc.trim();
    conditions.push(Prisma.sql`(a.code ILIKE ${amc} OR a.name ILIKE ${'%' + amc + '%'})`);
  }

  if (query.category && query.category.trim()) {
    const cat = query.category.trim();
    if (cat.toLowerCase() === 'fof') {
      conditions.push(Prisma.sql`(m.category ILIKE '%Fund of Funds%' OR m.category ILIKE '%FoF%' OR m.is_fof = true)`);
    } else {
      conditions.push(Prisma.sql`m.category ILIKE ${'%' + cat + '%'}`);
    }
  }

  if (query.portfolio_status && query.portfolio_status.trim()) {
    conditions.push(Prisma.sql`m.portfolio_status = ${query.portfolio_status.trim().toUpperCase()}`);
  }

  if (query.min_aum !== undefined) {
    conditions.push(Prisma.sql`COALESCE(fam.family_aum, m.aum_crores) >= ${Number(query.min_aum)}`);
  }

  if (query.max_aum !== undefined) {
    conditions.push(Prisma.sql`COALESCE(fam.family_aum, m.aum_crores) <= ${Number(query.max_aum)}`);
  }

  if (query.min_expense_ratio !== undefined) {
    conditions.push(Prisma.sql`m.expense_ratio >= ${Number(query.min_expense_ratio)}`);
  }

  if (query.max_expense_ratio !== undefined) {
    conditions.push(Prisma.sql`m.expense_ratio <= ${Number(query.max_expense_ratio)}`);
  }

  const whereClause = conditions.length > 0
    ? Prisma.sql`WHERE ${Prisma.join(conditions, ' AND ')}`
    : Prisma.empty;

  const orderClause = sortOrder === 'asc' ? Prisma.sql`ASC NULLS LAST` : Prisma.sql`DESC NULLS LAST`;

  const rows = await prisma.$queryRaw`
    WITH fam AS (
      SELECT amc_id, scheme_name, MAX(aum_crores) AS family_aum
      FROM mutual_funds
      WHERE portfolio_status = 'PORTFOLIO_VERIFIED'
      GROUP BY amc_id, scheme_name
    )
    SELECT m.id
    FROM mutual_funds m
    LEFT JOIN amcs a ON a.id = m.amc_id
    LEFT JOIN fam ON fam.amc_id = m.amc_id AND fam.scheme_name = m.scheme_name AND m.portfolio_status = 'PORTFOLIO_VERIFIED'
    ${whereClause}
    ORDER BY COALESCE(fam.family_aum, m.aum_crores) ${orderClause}, m.scheme_name ASC, m.id ASC
    LIMIT ${limit} OFFSET ${skip};
  `;

  return rows.map((r) => r.id);
}

export async function listFunds(query = {}) {
  const page = Math.max(1, parseInt(query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(query.limit, 10) || 25));
  const skip = (page - 1) * limit;

  // Build where conditions
  const where = {};

  // Search by schemeName OR schemeCode OR isin OR amc name/code
  if (query.search && query.search.trim()) {
    const search = query.search.trim();
    where.OR = [
      { schemeName: { contains: search, mode: 'insensitive' } },
      { schemeCode: { contains: search, mode: 'insensitive' } },
      { isin: { contains: search, mode: 'insensitive' } },
      { amc: { name: { contains: search, mode: 'insensitive' } } },
      { amc: { code: { contains: search, mode: 'insensitive' } } },
    ];
  }

  // Filter by AMC (slug code or name)
  if (query.amc && query.amc.trim()) {
    const amcSearch = query.amc.trim();
    where.amc = {
      OR: [
        { code: { equals: amcSearch, mode: 'insensitive' } },
        { name: { contains: amcSearch, mode: 'insensitive' } },
      ],
    };
  }

  // Filter by Category
  if (query.category && query.category.trim()) {
    const cat = query.category.trim();
    if (cat.toLowerCase() === 'fof') {
      const fofCondition = {
        OR: [
          { category: { contains: 'Fund of Funds', mode: 'insensitive' } },
          { category: { contains: 'FoF', mode: 'insensitive' } },
          { isFoF: true },
        ],
      };
      if (where.OR) {
        where.AND = [
          { OR: where.OR },
          fofCondition,
        ];
        delete where.OR;
      } else {
        where.OR = fofCondition.OR;
      }
    } else {
      where.category = { contains: cat, mode: 'insensitive' };
    }
  }

  // Filter by Portfolio Verification Status
  if (query.portfolio_status && query.portfolio_status.trim()) {
    where.portfolioStatus = query.portfolio_status.trim().toUpperCase();
  }

  // Filter by AUM range
  if (query.min_aum !== undefined || query.max_aum !== undefined) {
    where.aumCrores = {};
    if (query.min_aum !== undefined) {
      where.aumCrores.gte = Number(query.min_aum);
    }
    if (query.max_aum !== undefined) {
      where.aumCrores.lte = Number(query.max_aum);
    }
  }

  // Filter by Expense Ratio range
  if (query.min_expense_ratio !== undefined || query.max_expense_ratio !== undefined) {
    where.expenseRatio = {};
    if (query.min_expense_ratio !== undefined) {
      where.expenseRatio.gte = Number(query.min_expense_ratio);
    }
    if (query.max_expense_ratio !== undefined) {
      where.expenseRatio.lte = Number(query.max_expense_ratio);
    }
  }

  // Sorting
  const sortByParam = (query.sort_by || 'aum').toLowerCase();
  const sortColumn = SORT_FIELD_MAP[sortByParam] || 'aumCrores';
  const sortOrder = (query.sort_order || 'desc').toLowerCase() === 'asc' ? 'asc' : 'desc';

  const secondarySort = [];
  if (sortColumn !== 'schemeName') {
    secondarySort.push({ schemeName: 'asc' });
  }
  if (sortColumn !== 'schemeCode') {
    secondarySort.push({ schemeCode: 'asc' });
  }
  secondarySort.push({ id: 'asc' });

  const orderBy = [
    { [sortColumn]: { sort: sortOrder, nulls: 'last' } },
    ...secondarySort,
  ];

  // Filtered verified groups promise: If filtering for unverified status, verified groups is empty
  const filteredVerifiedGroupsPromise =
    where.portfolioStatus && where.portfolioStatus !== 'PORTFOLIO_VERIFIED'
      ? Promise.resolve([])
      : prisma.mutualFund.groupBy({
          by: ['amcId', 'schemeName'],
          where: {
            ...where,
            portfolioStatus: 'PORTFOLIO_VERIFIED',
          },
        });

  let recordsPromise;
  if (sortByParam === 'family_aum') {
    recordsPromise = (async () => {
      const orderedIds = await getFamilyAumOrderedIds(query, sortOrder, skip, limit);
      if (orderedIds.length === 0) return [];
      const fetched = await prisma.mutualFund.findMany({
        where: { id: { in: orderedIds } },
        include: { amc: true },
      });
      return fetched.sort((a, b) => orderedIds.indexOf(a.id) - orderedIds.indexOf(b.id));
    })();
  } else {
    recordsPromise = prisma.mutualFund.findMany({
      where,
      include: {
        amc: true,
      },
      orderBy,
      skip,
      take: limit,
    });
  }

  // Execute queries in parallel
  const [total, records, allVerifiedGroups, filteredVerifiedGroups] = await Promise.all([
    prisma.mutualFund.count({ where }),
    recordsPromise,
    prisma.mutualFund.groupBy({
      by: ['amcId', 'schemeName'],
      where: { portfolioStatus: 'PORTFOLIO_VERIFIED' },
      _max: { aumCrores: true },
    }),
    filteredVerifiedGroupsPromise,
  ]);

  const familyKey = (amcId, schemeName) => `${amcId}:::${schemeName}`;
  const familyAumMap = new Map(
    allVerifiedGroups.map((g) => [familyKey(g.amcId, g.schemeName), Number(g._max.aumCrores || 0)])
  );

  const totalFilteredFamilyAumCrores = Math.round(
    filteredVerifiedGroups.reduce((acc, g) => {
      const famAum = familyAumMap.get(familyKey(g.amcId, g.schemeName)) || 0;
      return acc + famAum;
    }, 0) * 10000
  ) / 10000;
  const totalVerifiedFamilies = filteredVerifiedGroups.length;

  const totalPages = Math.ceil(total / limit) || 1;

  const funds = records.map((fund) => {
    let familyAum = null;
    if (fund.portfolioStatus === 'PORTFOLIO_VERIFIED') {
      const famAum = familyAumMap.get(familyKey(fund.amcId, fund.schemeName));
      if (famAum !== undefined && famAum !== null && famAum > 0) {
        familyAum = famAum;
      } else if (fund.aumCrores !== null) {
        familyAum = toNumber(fund.aumCrores);
      }
    }
    return formatFund({
      ...fund,
      familyAumCrores: familyAum,
    });
  });

  return {
    funds,
    pagination: {
      total,
      page,
      limit,
      totalPages,
      hasPrev: page > 1,
      hasNext: page < totalPages,
      totalFamilyAumCrores: totalFilteredFamilyAumCrores,
      totalVerifiedFamilies,
    },
    summary: {
      totalFunds: total,
      totalFamilyAumCrores: totalFilteredFamilyAumCrores,
      totalVerifiedFamilies,
    },
  };
}

export async function getFundById(identifier) {
  // Support lookup by database primary key ID, AMFI schemeCode string, or ISIN
  const strId = String(identifier).trim();
  const numericId = parseInt(strId, 10);
  const isNumeric = !isNaN(numericId) && String(numericId) === strId;

  const where = isNumeric
    ? {
        OR: [
          { id: numericId },
          { schemeCode: strId },
        ],
      }
    : {
        OR: [
          { schemeCode: strId },
          { isin: strId },
        ],
      };

  const fund = await prisma.mutualFund.findFirst({
    where,
    include: {
      amc: true,
    },
    orderBy: { id: 'asc' },
  });

  if (!fund) {
    return null;
  }

  // Find the latest portfolio disclosure month for this fund
  const latestHolding = await prisma.fundHolding.findFirst({
    where: { mutualFundId: fund.id },
    orderBy: { portfolioMonth: 'desc' },
    select: { portfolioMonth: true },
  });

  const portfolioMonth = latestHolding ? latestHolding.portfolioMonth : null;

  // Retrieve all holdings for the latest portfolio month
  let rawHoldings = [];
  if (portfolioMonth) {
    rawHoldings = await prisma.fundHolding.findMany({
      where: {
        mutualFundId: fund.id,
        portfolioMonth,
      },
      include: {
        security: true,
      },
      orderBy: [{ percentageOfNav: 'desc' }, { marketValueInInr: 'desc' }],
    });
  }

  // Format holdings and calculate asset allocation summary
  const allocationMap = new Map();

  const formattedHoldings = rawHoldings.map((h) => {
    const sec = h.security;
    const assetType = sec.assetType || 'CASH_EQUIVALENT';
    const marketVal = toNumber(h.marketValueInInr) || 0;
    const pctNav = toNumber(h.percentageOfNav) || 0;

    // Aggregate into allocation map
    if (!allocationMap.has(assetType)) {
      allocationMap.set(assetType, {
        assetType,
        label: ASSET_TYPE_LABELS[assetType] || assetType,
        totalMarketValueInInr: 0,
        percentageOfNav: 0,
        holdingsCount: 0,
      });
    }

    const currentAlloc = allocationMap.get(assetType);
    currentAlloc.totalMarketValueInInr += marketVal;
    currentAlloc.percentageOfNav += pctNav;
    currentAlloc.holdingsCount += 1;

    return {
      id: h.id,
      securityId: sec.id,
      isin: sec.isin,
      name: sec.name,
      ticker: sec.ticker,
      sector: sec.sector,
      assetType: sec.assetType,
      marketCapCategory: sec.marketCapCategory,
      creditRating: sec.creditRating,
      couponRate: toNumber(sec.couponRate),
      maturityDate: formatDate(sec.maturityDate),
      quantity: toNumber(h.quantity),
      marketValueInInr: marketVal,
      percentageOfNav: pctNav,
      portfolioMonth: formatDate(h.portfolioMonth),
    };
  });

  // Resolve real internal scheme codes for MUTUAL_FUND_UNIT holdings (no broken ISIN-as-fund-ID links)
  const fofIsins = [...new Set(
    formattedHoldings
      .filter((h) => h.assetType === 'MUTUAL_FUND_UNIT' && h.isin)
      .map((h) => h.isin)
  )];
  if (fofIsins.length > 0) {
    const linkedFunds = await prisma.mutualFund.findMany({
      where: { isin: { in: fofIsins } },
      select: { isin: true, schemeCode: true },
    });
    const isinToSchemeCode = new Map(linkedFunds.map((lf) => [lf.isin, lf.schemeCode]));
    for (const h of formattedHoldings) {
      if (h.assetType === 'MUTUAL_FUND_UNIT') {
        h.linkedSchemeCode = isinToSchemeCode.get(h.isin) || null;
      }
    }
  }

  // Convert allocation map to sorted array (highest weight first)
  const allocationSummary = Array.from(allocationMap.values())
    .map((item) => ({
      ...item,
      percentageOfNav: Math.round(item.percentageOfNav * 1000) / 1000,
    }))
    .sort((a, b) => b.percentageOfNav - a.percentageOfNav);

  // Compute authentic aggregate market value of all holdings in Crores
  const totalHoldingMarketVal = formattedHoldings.reduce(
    (acc, h) => acc + (h.marketValueInInr || 0),
    0
  );
  const portfolioMarketValueCrores = totalHoldingMarketVal > 0
    ? Math.round((totalHoldingMarketVal / 10000000) * 10000) / 10000
    : null;

  const isVerified = fund.portfolioStatus === 'PORTFOLIO_VERIFIED';
  let familyAumCrores = null;
  if (isVerified) {
    if (fund.aumCrores !== null) {
      familyAumCrores = toNumber(fund.aumCrores);
    } else {
      // Look up official family AUM from a verified sibling with reliable verified family relationship (same amcId and schemeName)
      const sibling = await prisma.mutualFund.findFirst({
        where: {
          amcId: fund.amcId,
          schemeName: fund.schemeName,
          portfolioStatus: 'PORTFOLIO_VERIFIED',
          aumCrores: { not: null },
        },
        select: { aumCrores: true },
      });
      // Task 23B Requirement 1: If official family AUM cannot be established, return null. Never use portfolioMarketValueCrores!
      familyAumCrores = sibling ? toNumber(sibling.aumCrores) : null;
    }
  }

  // Task 23B Requirement 2: Do not expose shared family corpus as planAumCrores.
  // Set planAumCrores only when official source independently discloses individual plan AUM.
  // For verified funds, statutory filings disclose only the shared family corpus, not individual plan AUM.
  const planAumCrores = (fund.planAumCrores !== undefined && fund.planAumCrores !== null)
    ? toNumber(fund.planAumCrores)
    : (isVerified ? null : toNumber(fund.aumCrores));

  const isOptionAumDisclosed = Boolean(planAumCrores !== null);

  const formattedFund = {
    ...formatFund({
      ...fund,
      familyAumCrores,
      planAumCrores,
    }),
    portfolioMonth: formatDate(portfolioMonth),
    totalHoldingsCount: formattedHoldings.length,
    portfolioMarketValueCrores,
    familyAumCrores,
    isFamilyAum: isVerified,
    planAumCrores,
    isOptionAumDisclosed,
  };

  return {
    fund: formattedFund,
    allocationSummary,
    holdings: formattedHoldings,
  };
}
