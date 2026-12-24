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
 * Builds shared SQL filter conditions matching Prisma `listFunds` semantics.
 * AUM filters evaluate the effective displayed corpus: COALESCE(fam.family_aum, m.aum_crores).
 */
function buildSqlFilterConditions(query) {
  const conditions = [];

  if (query.search && query.search.trim()) {
    const s = `%${query.search.trim()}%`;
    conditions.push(Prisma.sql`(m.scheme_name ILIKE ${s} OR m.scheme_code ILIKE ${s} OR m.isin ILIKE ${s} OR a.name ILIKE ${s} OR a.code ILIKE ${s})`);
  }

  if (query.amc && query.amc.trim()) {
    const amc = query.amc.trim();
    conditions.push(Prisma.sql`(LOWER(a.code) = LOWER(${amc}) OR a.name ILIKE ${'%' + amc + '%'})`);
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

  const hasConditions = conditions.length > 0;
  return {
    hasConditions,
    whereClause: hasConditions
      ? Prisma.sql`WHERE ${Prisma.join(conditions, ' AND ')}`
      : Prisma.empty,
  };
}

/**
 * Safely resolves fund IDs, total count, and avg TER using the shared family-AUM CTE.
 * Ensures sorting, effective-AUM filtering, count, and pagination use identical predicates.
 */
async function queryFundsWithFamilyCte(query, sortByParam, sortOrder, skip, limit) {
  const { hasConditions, whereClause } = buildSqlFilterConditions(query);
  const dir = sortOrder === 'asc' ? Prisma.sql`ASC` : Prisma.sql`DESC`;
  const dirNullsLast = sortOrder === 'asc' ? Prisma.sql`ASC NULLS LAST` : Prisma.sql`DESC NULLS LAST`;

  let primaryOrder;
  switch (sortByParam) {
    case 'family_aum':
      primaryOrder = Prisma.sql`COALESCE(fam.family_aum, m.aum_crores) ${dirNullsLast}`;
      break;
    case 'aum':
      primaryOrder = Prisma.sql`m.aum_crores ${dirNullsLast}`;
      break;
    case 'expense_ratio':
      primaryOrder = Prisma.sql`m.expense_ratio ${dirNullsLast}`;
      break;
    case 'nav':
      primaryOrder = Prisma.sql`m.latest_nav ${dirNullsLast}`;
      break;
    case 'name':
      primaryOrder = Prisma.sql`m.scheme_name ${dir}`;
      break;
    case 'code':
      primaryOrder = Prisma.sql`m.scheme_code ${dir}`;
      break;
    default:
      primaryOrder = Prisma.sql`m.aum_crores ${dirNullsLast}`;
  }

  const secondaryParts = [];
  if (sortByParam !== 'name') secondaryParts.push(Prisma.sql`m.scheme_name ASC`);
  if (sortByParam !== 'code') secondaryParts.push(Prisma.sql`m.scheme_code ASC`);
  secondaryParts.push(Prisma.sql`m.id ASC`);
  const orderByClause = Prisma.sql`${primaryOrder}, ${Prisma.join(secondaryParts, ', ')}`;

  const famCte = Prisma.sql`
    WITH fam AS (
      SELECT amc_id, scheme_name, MAX(aum_crores) AS family_aum
      FROM mutual_funds
      WHERE portfolio_status = 'PORTFOLIO_VERIFIED'
      GROUP BY amc_id, scheme_name
    )
  `;

  const [idRows, aggRows, famRows] = await Promise.all([
    prisma.$queryRaw`
      ${famCte}
      SELECT m.id
      FROM mutual_funds m
      LEFT JOIN amcs a ON a.id = m.amc_id
      LEFT JOIN fam ON fam.amc_id = m.amc_id AND fam.scheme_name = m.scheme_name AND m.portfolio_status = 'PORTFOLIO_VERIFIED'
      ${whereClause}
      ORDER BY ${orderByClause}
      LIMIT ${limit} OFFSET ${skip};
    `,
    prisma.$queryRaw`
      ${famCte}
      SELECT COUNT(*)::int AS total, AVG(m.expense_ratio) AS avg_ter
      FROM mutual_funds m
      LEFT JOIN amcs a ON a.id = m.amc_id
      LEFT JOIN fam ON fam.amc_id = m.amc_id AND fam.scheme_name = m.scheme_name AND m.portfolio_status = 'PORTFOLIO_VERIFIED'
      ${whereClause};
    `,
    prisma.$queryRaw`
      ${famCte}
      SELECT DISTINCT m.amc_id, m.scheme_name, COALESCE(fam.family_aum, 0) AS family_aum
      FROM mutual_funds m
      LEFT JOIN amcs a ON a.id = m.amc_id
      LEFT JOIN fam ON fam.amc_id = m.amc_id AND fam.scheme_name = m.scheme_name AND m.portfolio_status = 'PORTFOLIO_VERIFIED'
      ${whereClause}
      ${hasConditions ? Prisma.sql`AND m.portfolio_status = 'PORTFOLIO_VERIFIED'` : Prisma.sql`WHERE m.portfolio_status = 'PORTFOLIO_VERIFIED'`};
    `,
  ]);

  const orderedIds = idRows.map((r) => r.id);
  const total = Number(aggRows[0]?.total || 0);
  const rawAvgTer = aggRows[0]?.avg_ter;
  const avgExpenseRatio = rawAvgTer !== null && rawAvgTer !== undefined && !isNaN(Number(rawAvgTer))
    ? Math.round(Number(rawAvgTer) * 100) / 100
    : null;
  const totalVerifiedFamilies = famRows.length;
  const totalFilteredFamilyAumCrores = Math.round(
    famRows.reduce((acc, g) => acc + Number(g.family_aum || 0), 0) * 10000
  ) / 10000;

  return { orderedIds, total, avgExpenseRatio, totalVerifiedFamilies, totalFilteredFamilyAumCrores };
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

  const useFamilyCte =
    sortByParam === 'family_aum' ||
    query.min_aum !== undefined ||
    query.max_aum !== undefined;

  let total;
  let records;
  let totalFilteredFamilyAumCrores;
  let totalVerifiedFamilies;
  let avgExpenseRatio;
  let familyAumMap;

  if (useFamilyCte) {
    const [cteRes, allVerifiedGroups] = await Promise.all([
      queryFundsWithFamilyCte(query, sortByParam, sortOrder, skip, limit),
      prisma.mutualFund.groupBy({
        by: ['amcId', 'schemeName'],
        where: { portfolioStatus: 'PORTFOLIO_VERIFIED' },
        _max: { aumCrores: true },
      }),
    ]);

    total = cteRes.total;
    totalFilteredFamilyAumCrores = cteRes.totalFilteredFamilyAumCrores;
    totalVerifiedFamilies = cteRes.totalVerifiedFamilies;
    avgExpenseRatio = cteRes.avgExpenseRatio;
    familyAumMap = new Map(
      allVerifiedGroups.map((g) => [`${g.amcId}:::${g.schemeName}`, Number(g._max.aumCrores || 0)])
    );

    if (cteRes.orderedIds.length === 0) {
      records = [];
    } else {
      const orderPos = new Map(cteRes.orderedIds.map((id, idx) => [id, idx]));
      const fetched = await prisma.mutualFund.findMany({
        where: { id: { in: cteRes.orderedIds } },
        include: { amc: true },
      });
      records = fetched.sort((a, b) => (orderPos.get(a.id) ?? 0) - (orderPos.get(b.id) ?? 0));
    }
  } else {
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

    const [t, r, allVerifiedGroups, filteredVerifiedGroups, terAgg] = await Promise.all([
      prisma.mutualFund.count({ where }),
      prisma.mutualFund.findMany({
        where,
        include: { amc: true },
        orderBy,
        skip,
        take: limit,
      }),
      prisma.mutualFund.groupBy({
        by: ['amcId', 'schemeName'],
        where: { portfolioStatus: 'PORTFOLIO_VERIFIED' },
        _max: { aumCrores: true },
      }),
      filteredVerifiedGroupsPromise,
      prisma.mutualFund.aggregate({
        where,
        _avg: { expenseRatio: true },
      }),
    ]);

    total = t;
    records = r;
    familyAumMap = new Map(
      allVerifiedGroups.map((g) => [`${g.amcId}:::${g.schemeName}`, Number(g._max.aumCrores || 0)])
    );
    totalFilteredFamilyAumCrores = Math.round(
      filteredVerifiedGroups.reduce((acc, g) => {
        const famAum = familyAumMap.get(`${g.amcId}:::${g.schemeName}`) || 0;
        return acc + famAum;
      }, 0) * 10000
    ) / 10000;
    totalVerifiedFamilies = filteredVerifiedGroups.length;
    const rawAvgTer = terAgg?._avg?.expenseRatio;
    avgExpenseRatio = rawAvgTer !== null && rawAvgTer !== undefined && !isNaN(Number(rawAvgTer))
      ? Math.round(Number(rawAvgTer) * 100) / 100
      : null;
  }

  const familyKey = (amcId, schemeName) => `${amcId}:::${schemeName}`;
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
      avgExpenseRatio,
    },
    summary: {
      totalFunds: total,
      totalFamilyAumCrores: totalFilteredFamilyAumCrores,
      totalVerifiedFamilies,
      avgExpenseRatio,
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
