// Fund Service: Business logic for Mutual Funds
import prisma from '../prisma.js';
import { Prisma } from '@prisma/client';
import { formatFund, toNumber, formatDate, getPreviousCompletedMonth } from '../utils/formatters.js';
import { extractFundFamilyName } from '../utils/fundGrouping.js';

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
  DERIVATIVE: 'Derivatives (Futures & Options)',
  MUTUAL_FUND_UNIT: 'Underlying Mutual Funds (FoF)',
};

function getEffectiveAssetType(sec) {
  if (sec?.isin?.startsWith('SYN-DERIV-') || sec?.sector === 'Derivatives') {
    return 'DERIVATIVE';
  }
  return sec?.assetType || 'CASH_EQUIVALENT';
}

function getIdentifierType(isin) {
  if (!isin) return 'UNKNOWN';
  if (isin.startsWith('SYN-DERIV-')) return 'SYNTHETIC_DERIVATIVE';
  if (isin.startsWith('SYN-')) return 'SYNTHETIC_CASH_OR_COMMODITY';
  if (isin.startsWith('IN')) return 'INDIAN_ISIN';
  return 'FOREIGN_ISIN';
}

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

  if (query.plan_type && query.plan_type.trim() && query.plan_type.trim().toLowerCase() !== 'all') {
    conditions.push(Prisma.sql`LOWER(m.plan_type) = ${query.plan_type.trim().toLowerCase()}`);
  }

  if (query.option_type && query.option_type.trim() && query.option_type.trim().toLowerCase() !== 'all') {
    conditions.push(Prisma.sql`m.option_type ILIKE ${'%' + query.option_type.trim() + '%'}`);
  }

  if (query.portfolio_status && query.portfolio_status.trim()) {
    const status = query.portfolio_status.trim().toUpperCase();
    const primaryMonth = getPreviousCompletedMonth().date;
    if (status === 'OCTOBER_VERIFIED' || status === 'REPORTING_MONTH_VERIFIED') {
      conditions.push(Prisma.sql`m.portfolio_status = 'PORTFOLIO_VERIFIED' AND EXISTS (SELECT 1 FROM fund_holdings fh WHERE fh.mutual_fund_id = m.id AND fh.portfolio_month = ${primaryMonth}::date)`);
    } else if (status === 'CURRENT_PERIOD_VERIFIED' || status === 'CURRENT_VERIFIED') {
      conditions.push(Prisma.sql`m.portfolio_status = 'PORTFOLIO_VERIFIED' AND EXISTS (SELECT 1 FROM fund_holdings fh WHERE fh.mutual_fund_id = m.id AND fh.portfolio_month >= '2026-01-01'::date)`);
    } else if (status === 'HISTORICAL_DISCLOSURE_ONLY' || status === 'HISTORICAL_ONLY') {
      conditions.push(Prisma.sql`(m.portfolio_status = 'HISTORICAL_DISCLOSURE_ONLY' OR (m.portfolio_status = 'PORTFOLIO_VERIFIED' AND EXISTS (SELECT 1 FROM fund_holdings fh WHERE fh.mutual_fund_id = m.id AND fh.portfolio_month < '2026-01-01'::date) AND NOT EXISTS (SELECT 1 FROM fund_holdings fh WHERE fh.mutual_fund_id = m.id AND fh.portfolio_month >= '2026-01-01'::date)))`);
    } else if (status === 'PENDING_VERIFICATION') {
      conditions.push(Prisma.sql`m.portfolio_status = 'PORTFOLIO_VERIFIED' AND NOT EXISTS (SELECT 1 FROM fund_holdings fh WHERE fh.mutual_fund_id = m.id AND fh.portfolio_month = ${primaryMonth}::date)`);
    } else if (status === 'PORTFOLIO_VERIFIED') {
      conditions.push(Prisma.sql`m.portfolio_status IN ('PORTFOLIO_VERIFIED', 'HISTORICAL_DISCLOSURE_ONLY')`);
    } else {
      conditions.push(Prisma.sql`m.portfolio_status = ${status}`);
    }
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
      WHERE portfolio_status IN ('PORTFOLIO_VERIFIED', 'HISTORICAL_DISCLOSURE_ONLY')
      GROUP BY amc_id, scheme_name
    )
  `;

  const reqPortfolioStatus = (query.portfolio_status || '').trim().toUpperCase();
  let famRowsPromise;
  if (reqPortfolioStatus === 'PORTFOLIO_UNAVAILABLE') {
    famRowsPromise = Promise.resolve([]);
  } else {
    const famStatusCondition =
      reqPortfolioStatus === 'PORTFOLIO_VERIFIED'
        ? Prisma.sql`m.portfolio_status IN ('PORTFOLIO_VERIFIED', 'HISTORICAL_DISCLOSURE_ONLY')`
        : reqPortfolioStatus === 'HISTORICAL_DISCLOSURE_ONLY' || reqPortfolioStatus === 'HISTORICAL_ONLY'
        ? Prisma.sql`m.portfolio_status = 'HISTORICAL_DISCLOSURE_ONLY'`
        : Prisma.sql`m.portfolio_status = 'PORTFOLIO_VERIFIED'`;
    famRowsPromise = prisma.$queryRaw`
      ${famCte}
      SELECT DISTINCT m.amc_id, m.scheme_name, COALESCE(fam.family_aum, 0) AS family_aum
      FROM mutual_funds m
      LEFT JOIN amcs a ON a.id = m.amc_id
      LEFT JOIN fam ON fam.amc_id = m.amc_id AND fam.scheme_name = m.scheme_name AND m.portfolio_status IN ('PORTFOLIO_VERIFIED', 'HISTORICAL_DISCLOSURE_ONLY')
      ${whereClause}
      ${hasConditions ? Prisma.sql`AND ${famStatusCondition}` : Prisma.sql`WHERE ${famStatusCondition}`};
    `;
  }

  const [idRows, aggRows, famRows] = await Promise.all([
    prisma.$queryRaw`
      ${famCte}
      SELECT m.id
      FROM mutual_funds m
      LEFT JOIN amcs a ON a.id = m.amc_id
      LEFT JOIN fam ON fam.amc_id = m.amc_id AND fam.scheme_name = m.scheme_name AND m.portfolio_status IN ('PORTFOLIO_VERIFIED', 'HISTORICAL_DISCLOSURE_ONLY')
      ${whereClause}
      ORDER BY ${orderByClause}
      LIMIT ${limit} OFFSET ${skip};
    `,
    prisma.$queryRaw`
      ${famCte}
      SELECT COUNT(*)::int AS total, AVG(m.expense_ratio) AS avg_ter
      FROM mutual_funds m
      LEFT JOIN amcs a ON a.id = m.amc_id
      LEFT JOIN fam ON fam.amc_id = m.amc_id AND fam.scheme_name = m.scheme_name AND m.portfolio_status IN ('PORTFOLIO_VERIFIED', 'HISTORICAL_DISCLOSURE_ONLY')
      ${whereClause};
    `,
    famRowsPromise,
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

/**
 * Lists distinct Fund Families with aggregated metrics and child plan/option variants.
 * Guarantees zero duplicate-looking rows in Fund Explorer while preserving access to every authentic AMFI variant.
 */
export async function listFundFamilies(query = {}) {
  const page = Math.max(1, parseInt(query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(query.limit, 10) || 25));
  const skip = (page - 1) * limit;

  const baseConditions = [];

  if (query.search && query.search.trim()) {
    const s = `%${query.search.trim()}%`;
    baseConditions.push(
      Prisma.sql`(m.scheme_name ILIKE ${s} OR m.scheme_code ILIKE ${s} OR m.isin ILIKE ${s} OR a.name ILIKE ${s} OR a.code ILIKE ${s})`
    );
  }

  if (query.amc && query.amc.trim()) {
    const amc = query.amc.trim();
    baseConditions.push(Prisma.sql`(a.code ILIKE ${amc} OR a.name ILIKE ${'%' + amc + '%'})`);
  }

  if (query.category && query.category.trim()) {
    const cat = query.category.trim();
    if (cat.toLowerCase() === 'fof') {
      baseConditions.push(
        Prisma.sql`(m.category ILIKE '%Fund of Funds%' OR m.category ILIKE '%FoF%' OR m.is_fof = true)`
      );
    } else {
      baseConditions.push(Prisma.sql`m.category ILIKE ${'%' + cat + '%'}`);
    }
  }

  if (query.plan_type && query.plan_type.trim() && query.plan_type.trim().toLowerCase() !== 'all') {
    baseConditions.push(Prisma.sql`LOWER(m.plan_type) = ${query.plan_type.trim().toLowerCase()}`);
  }

  if (query.option_type && query.option_type.trim() && query.option_type.trim().toLowerCase() !== 'all') {
    baseConditions.push(Prisma.sql`m.option_type ILIKE ${'%' + query.option_type.trim() + '%'}`);
  }

  if (query.portfolio_status && query.portfolio_status.trim()) {
    const status = query.portfolio_status.trim().toUpperCase();
    const primaryMonth = getPreviousCompletedMonth().date;
    if (status === 'OCTOBER_VERIFIED' || status === 'REPORTING_MONTH_VERIFIED') {
      baseConditions.push(
        Prisma.sql`m.portfolio_status = 'PORTFOLIO_VERIFIED' AND EXISTS (SELECT 1 FROM fund_holdings fh WHERE fh.mutual_fund_id = m.id AND fh.portfolio_month = ${primaryMonth}::date)`
      );
    } else if (status === 'CURRENT_PERIOD_VERIFIED' || status === 'CURRENT_VERIFIED') {
      baseConditions.push(
        Prisma.sql`m.portfolio_status = 'PORTFOLIO_VERIFIED' AND EXISTS (SELECT 1 FROM fund_holdings fh WHERE fh.mutual_fund_id = m.id AND fh.portfolio_month >= '2026-01-01'::date)`
      );
    } else if (status === 'HISTORICAL_DISCLOSURE_ONLY' || status === 'HISTORICAL_ONLY') {
      baseConditions.push(
        Prisma.sql`(m.portfolio_status = 'HISTORICAL_DISCLOSURE_ONLY' OR (m.portfolio_status = 'PORTFOLIO_VERIFIED' AND EXISTS (SELECT 1 FROM fund_holdings fh WHERE fh.mutual_fund_id = m.id AND fh.portfolio_month < '2026-01-01'::date) AND NOT EXISTS (SELECT 1 FROM fund_holdings fh WHERE fh.mutual_fund_id = m.id AND fh.portfolio_month >= '2026-01-01'::date)))`
      );
    } else if (status === 'PENDING_VERIFICATION') {
      baseConditions.push(
        Prisma.sql`m.portfolio_status = 'PORTFOLIO_VERIFIED' AND NOT EXISTS (SELECT 1 FROM fund_holdings fh WHERE fh.mutual_fund_id = m.id AND fh.portfolio_month = ${primaryMonth}::date)`
      );
    } else if (status === 'PORTFOLIO_VERIFIED') {
      baseConditions.push(
        Prisma.sql`m.portfolio_status IN ('PORTFOLIO_VERIFIED', 'HISTORICAL_DISCLOSURE_ONLY')`
      );
    } else if (status === 'PORTFOLIO_UNAVAILABLE') {
      baseConditions.push(Prisma.sql`m.portfolio_status = 'PORTFOLIO_UNAVAILABLE'`);
    } else {
      baseConditions.push(Prisma.sql`m.portfolio_status = ${status}`);
    }
  }

  const baseWhere = baseConditions.length > 0
    ? Prisma.sql`WHERE ${Prisma.join(baseConditions, ' AND ')}`
    : Prisma.empty;

  const outerConditions = [];
  if (query.min_aum !== undefined && query.min_aum !== '') {
    outerConditions.push(Prisma.sql`f.family_aum >= ${Number(query.min_aum)}`);
  }
  if (query.max_aum !== undefined && query.max_aum !== '') {
    outerConditions.push(Prisma.sql`f.family_aum <= ${Number(query.max_aum)}`);
  }
  if (query.min_expense_ratio !== undefined && query.min_expense_ratio !== '') {
    outerConditions.push(Prisma.sql`f.min_ter >= ${Number(query.min_expense_ratio)}`);
  }
  if (query.max_expense_ratio !== undefined && query.max_expense_ratio !== '') {
    outerConditions.push(Prisma.sql`f.max_ter <= ${Number(query.max_expense_ratio)}`);
  }

  const outerWhere = outerConditions.length > 0
    ? Prisma.sql`WHERE ${Prisma.join(outerConditions, ' AND ')}`
    : Prisma.empty;

  const sortOrder = (query.sort_order || 'desc').toLowerCase() === 'asc'
    ? Prisma.sql`ASC NULLS LAST`
    : Prisma.sql`DESC NULLS LAST`;

  let orderBy = Prisma.sql`ORDER BY f.family_aum ${sortOrder}, f.scheme_name ASC`;
  if (query.sort_by === 'name') {
    orderBy = Prisma.sql`ORDER BY f.scheme_name ${sortOrder}, f.family_aum DESC NULLS LAST`;
  } else if (query.sort_by === 'expense_ratio') {
    orderBy = Prisma.sql`ORDER BY f.min_ter ${sortOrder}, f.family_aum DESC NULLS LAST`;
  } else if (query.sort_by === 'nav') {
    orderBy = Prisma.sql`ORDER BY f.max_nav ${sortOrder}, f.family_aum DESC NULLS LAST`;
  } else if (query.sort_by === 'aum' || query.sort_by === 'family_aum') {
    orderBy = Prisma.sql`ORDER BY f.family_aum ${sortOrder}, f.scheme_name ASC`;
  }

  const rawFamilies = await prisma.$queryRaw`
    WITH filtered_funds AS (
      SELECT 
        m.*, 
        a.name AS amc_name, 
        a.code AS amc_code,
        TRIM(REGEXP_REPLACE(
          REGEXP_REPLACE(
            REGEXP_REPLACE(
              m.scheme_name, 
              '[[:space:]]*[-–—][[:space:]]*(Growth|IDCW|Dividend|Bonus)([[:space:]]*Option)?$', 
              '', 
              'i'
            ),
            '[[:space:]]*[-–—][[:space:]]*(Div\\.|Cash)[[:space:]]*Option$', 
            '', 
            'i'
          ),
          '[[:space:]]+', 
          ' ', 
          'g'
        )) AS family_name
      FROM mutual_funds m
      JOIN amcs a ON a.id = m.amc_id
      ${baseWhere}
    ),
    fam_agg AS (
      SELECT 
        m.amc_id,
        MIN(m.family_name) AS scheme_name,
        MIN(m.category) AS category,
        m.amc_name,
        m.amc_code,
        COUNT(m.id)::int AS variant_count,
        MAX(m.aum_crores) AS family_aum,
        MIN(m.expense_ratio) AS min_ter,
        MAX(m.expense_ratio) AS max_ter,
        MAX(m.latest_nav) AS max_nav,
        MAX(CASE WHEN m.portfolio_status = 'PORTFOLIO_VERIFIED' THEN 2 WHEN m.portfolio_status = 'HISTORICAL_DISCLOSURE_ONLY' THEN 1 ELSE 0 END) AS status_rank,
        (ARRAY_AGG(m.id ORDER BY 
          CASE WHEN m.plan_type = 'Direct' AND m.option_type = 'Growth' THEN 1 
               WHEN m.plan_type = 'Regular' AND m.option_type = 'Growth' THEN 2 
               WHEN m.plan_type = 'Direct' THEN 3 
               ELSE 4 END, m.id ASC))[1] AS primary_fund_id,
        ARRAY_AGG(m.id)::int[] AS variant_ids,
        SUM(COUNT(m.id)) OVER()::int AS total_schemes_in_filtered,
        SUM(MAX(m.aum_crores)) OVER()::numeric AS total_filtered_family_aum
      FROM filtered_funds m
      GROUP BY m.amc_id, LOWER(m.family_name), m.amc_name, m.amc_code
    )
    SELECT 
      f.*,
      COUNT(*) OVER()::int AS total_families
    FROM fam_agg f
    ${outerWhere}
    ${orderBy}
    LIMIT ${limit} OFFSET ${skip};
  `;

  if (!rawFamilies || rawFamilies.length === 0) {
    return {
      funds: [],
      pagination: {
        total: 0,
        totalFamilies: 0,
        totalSchemes: 0,
        page,
        limit,
        totalPages: 1,
        hasPrev: false,
        hasNext: false,
        totalFamilyAumCrores: 0,
      },
    };
  }

  const totalFamilies = Number(rawFamilies[0].total_families || 0);
  const totalSchemes = Number(rawFamilies[0].total_schemes_in_filtered || 0);

  // Fetch primary funds and all variants for these families
  const primaryIds = rawFamilies.map((f) => f.primary_fund_id);
  const allVariantIds = rawFamilies.flatMap((f) => f.variant_ids || []);
  const [primaryFunds, allVariants] = await Promise.all([
    prisma.mutualFund.findMany({
      where: { id: { in: primaryIds } },
      include: { amc: true },
    }),
    prisma.mutualFund.findMany({
      where: { id: { in: allVariantIds } },
      include: { amc: true },
      orderBy: [
        { planType: 'asc' },
        { optionType: 'asc' },
        { id: 'asc' },
      ],
    }),
  ]);

  const primaryMap = new Map(primaryFunds.map((p) => [p.id, p]));
  const variantMap = new Map(allVariants.map((v) => [v.id, v]));

  // Calculate sum of family AUM across all filtered families
  const totalFamilyAumCrores = rawFamilies[0]?.total_filtered_family_aum !== undefined && rawFamilies[0]?.total_filtered_family_aum !== null
    ? Math.round(Number(rawFamilies[0].total_filtered_family_aum) * 10000) / 10000
    : Math.round(rawFamilies.reduce((acc, f) => acc + (f.family_aum ? Number(f.family_aum) : 0), 0) * 10000) / 10000;

  const funds = rawFamilies.map((f) => {
    const prim = primaryMap.get(f.primary_fund_id);
    const variants = (f.variant_ids || []).map((id) => variantMap.get(id)).filter(Boolean);
    const status = f.status_rank === 2
      ? 'PORTFOLIO_VERIFIED'
      : (f.status_rank === 1 ? 'HISTORICAL_DISCLOSURE_ONLY' : 'PORTFOLIO_UNAVAILABLE');
    const classification = f.status_rank === 2
      ? 'CURRENT_PERIOD_VERIFIED'
      : (f.status_rank === 1 ? 'HISTORICAL_DISCLOSURE_ONLY' : 'DISCLOSURE_UNAVAILABLE');

    const formattedVariants = variants.map((v) => ({
      id: v.id,
      schemeCode: v.schemeCode,
      isin: v.isin,
      schemeName: v.schemeName,
      planType: v.planType,
      optionType: v.optionType,
      latestNav: toNumber(v.latestNav),
      navDate: formatDate(v.navDate),
      expenseRatio: toNumber(v.expenseRatio),
      portfolioStatus: v.portfolioStatus,
      aumCrores: toNumber(v.aumCrores),
      isCurrentPlan: v.id === f.primary_fund_id,
    }));

    return {
      id: prim ? prim.id : f.primary_fund_id,
      familyKey: `${f.amc_id}:::${f.scheme_name}`,
      schemeName: f.scheme_name,
      category: f.category,
      amc: {
        id: f.amc_id,
        code: f.amc_code,
        name: f.amc_name,
      },
      familyAumCrores: f.family_aum !== null ? Number(f.family_aum) : null,
      aumCrores: f.family_aum !== null ? Number(f.family_aum) : null,
      minExpenseRatio: f.min_ter !== null ? Number(f.min_ter) : null,
      maxExpenseRatio: f.max_ter !== null ? Number(f.max_ter) : null,
      expenseRatio: prim?.expenseRatio ? Number(prim.expenseRatio) : (f.min_ter !== null ? Number(f.min_ter) : null),
      latestNav: prim?.latestNav ? Number(prim.latestNav) : null,
      navDate: prim?.navDate ? formatDate(prim.navDate) : null,
      schemeCode: prim?.schemeCode || '',
      isin: prim?.isin || '',
      planType: prim?.planType || 'Direct',
      optionType: prim?.optionType || 'Growth',
      riskLevel: prim?.riskLevel || 'Moderate',
      fundManager: prim?.fundManager || null,
      benchmark: prim?.benchmark || null,
      exitLoad: prim?.exitLoad || null,
      portfolioStatus: status,
      reportingPeriodClassification: classification,
      isCurrentPeriodVerified: f.status_rank === 2,
      isHistoricalOnly: f.status_rank === 1,
      variantCount: f.variant_count,
      primaryFund: prim ? formatFund(prim) : null,
      variants: formattedVariants,
      isFamilyGroup: true,
    };
  });

  return {
    funds,
    pagination: {
      total: totalFamilies,
      totalFamilies,
      totalSchemes,
      page,
      limit,
      totalPages: Math.ceil(totalFamilies / limit) || 1,
      hasPrev: page > 1,
      hasNext: page * limit < totalFamilies,
      totalFamilyAumCrores,
    },
  };
}

export async function listFunds(query = {}) {
  const groupBy = (query.group_by || query.groupBy || '').toLowerCase();
  if (groupBy === 'family') {
    return listFundFamilies(query);
  }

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

  // Filter by Plan Type & Option Type (flat mode)
  if (query.plan_type && query.plan_type.trim() && query.plan_type.trim().toLowerCase() !== 'all') {
    where.planType = { equals: query.plan_type.trim(), mode: 'insensitive' };
  }
  if (query.option_type && query.option_type.trim() && query.option_type.trim().toLowerCase() !== 'all') {
    where.optionType = { contains: query.option_type.trim(), mode: 'insensitive' };
  }

  // Filter by Portfolio Verification Status
  if (query.portfolio_status && query.portfolio_status.trim()) {
    const status = query.portfolio_status.trim().toUpperCase();
    const primaryMonth = getPreviousCompletedMonth().date;
    if (status === 'OCTOBER_VERIFIED' || status === 'REPORTING_MONTH_VERIFIED') {
      where.portfolioStatus = 'PORTFOLIO_VERIFIED';
      where.holdings = {
        some: {
          portfolioMonth: new Date(`${primaryMonth}T00:00:00.000Z`),
        },
      };
    } else if (status === 'CURRENT_PERIOD_VERIFIED' || status === 'CURRENT_VERIFIED') {
      where.portfolioStatus = 'PORTFOLIO_VERIFIED';
      where.holdings = {
        some: {
          portfolioMonth: { gte: new Date('2026-01-01T00:00:00.000Z') },
        },
      };
    } else if (status === 'HISTORICAL_DISCLOSURE_ONLY' || status === 'HISTORICAL_ONLY') {
      const histCondition = {
        OR: [
          { portfolioStatus: 'HISTORICAL_DISCLOSURE_ONLY' },
          {
            portfolioStatus: 'PORTFOLIO_VERIFIED',
            holdings: {
              none: {
                portfolioMonth: { gte: new Date('2026-01-01T00:00:00.000Z') },
              },
              some: {
                portfolioMonth: { lt: new Date('2026-01-01T00:00:00.000Z') },
              },
            },
          },
        ],
      };
      if (where.OR) {
        where.AND = where.AND || [];
        where.AND.push({ OR: where.OR });
        where.AND.push(histCondition);
        delete where.OR;
      } else if (where.AND) {
        where.AND.push(histCondition);
      } else {
        where.OR = histCondition.OR;
      }
    } else if (status === 'PENDING_VERIFICATION') {
      where.portfolioStatus = 'PORTFOLIO_VERIFIED';
      where.holdings = {
        none: {
          portfolioMonth: new Date(`${primaryMonth}T00:00:00.000Z`),
        },
      };
    } else if (status === 'PORTFOLIO_VERIFIED') {
      where.portfolioStatus = { in: ['PORTFOLIO_VERIFIED', 'HISTORICAL_DISCLOSURE_ONLY'] };
    } else {
      where.portfolioStatus = status;
    }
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

  const familyKey = (amcId, schemeName) => `${amcId}:::${schemeName}`;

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
        where: { portfolioStatus: { in: ['PORTFOLIO_VERIFIED', 'HISTORICAL_DISCLOSURE_ONLY'] } },
        _max: { aumCrores: true },
      }),
    ]);

    total = cteRes.total;
    totalFilteredFamilyAumCrores = cteRes.totalFilteredFamilyAumCrores;
    totalVerifiedFamilies = cteRes.totalVerifiedFamilies;
    avgExpenseRatio = cteRes.avgExpenseRatio;
    familyAumMap = new Map(
      allVerifiedGroups.map((g) => [familyKey(g.amcId, g.schemeName), Number(g._max.aumCrores || 0)])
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
    const { holdings: _ignoredHoldings, ...whereForGroupBy } = where;
    const reqPortfolioStatus = (query.portfolio_status || '').trim().toUpperCase();
    const filteredVerifiedGroupsPromise =
      reqPortfolioStatus === 'PORTFOLIO_UNAVAILABLE'
        ? Promise.resolve([])
        : prisma.mutualFund.groupBy({
            by: ['amcId', 'schemeName'],
            where: {
              ...whereForGroupBy,
              portfolioStatus:
                reqPortfolioStatus === 'PORTFOLIO_VERIFIED'
                  ? { in: ['PORTFOLIO_VERIFIED', 'HISTORICAL_DISCLOSURE_ONLY'] }
                  : reqPortfolioStatus === 'HISTORICAL_DISCLOSURE_ONLY' || reqPortfolioStatus === 'HISTORICAL_ONLY'
                  ? 'HISTORICAL_DISCLOSURE_ONLY'
                  : 'PORTFOLIO_VERIFIED',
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
        where: { portfolioStatus: { in: ['PORTFOLIO_VERIFIED', 'HISTORICAL_DISCLOSURE_ONLY'] } },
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
      allVerifiedGroups.map((g) => [familyKey(g.amcId, g.schemeName), Number(g._max.aumCrores || 0)])
    );
    totalFilteredFamilyAumCrores = Math.round(
      filteredVerifiedGroups.reduce((acc, g) => {
        const famAum = familyAumMap.get(familyKey(g.amcId, g.schemeName)) || 0;
        return acc + famAum;
      }, 0) * 10000
    ) / 10000;
    totalVerifiedFamilies = filteredVerifiedGroups.length;
    const rawAvgTer = terAgg?._avg?.expenseRatio;
    avgExpenseRatio = rawAvgTer !== null && rawAvgTer !== undefined && !isNaN(Number(rawAvgTer))
      ? Math.round(Number(rawAvgTer) * 100) / 100
      : null;
  }

  const totalPages = Math.ceil(total / limit) || 1;

  // Batch resolve verified portfolio dates for verified schemes on this page
  const verifiedFundsOnPage = records.filter(
    (r) => r.portfolioStatus === 'PORTFOLIO_VERIFIED' || r.portfolioStatus === 'HISTORICAL_DISCLOSURE_ONLY'
  );
  const schemeDateMap = new Map();
  if (verifiedFundsOnPage.length > 0) {
    const verifiedIds = verifiedFundsOnPage.map((r) => r.id);
    const holdingDates = await prisma.fundHolding.findMany({
      where: { mutualFundId: { in: verifiedIds } },
      select: { mutualFundId: true, portfolioMonth: true },
      distinct: ['mutualFundId', 'portfolioMonth'],
      orderBy: { portfolioMonth: 'desc' },
    });
    for (const hd of holdingDates) {
      if (!schemeDateMap.has(hd.mutualFundId)) {
        schemeDateMap.set(hd.mutualFundId, formatDate(hd.portfolioMonth));
      }
    }
  }

  const funds = records.map((fund) => {
    let familyAum = null;
    let schemePortfolioDate = null;
    const hasFilings = fund.portfolioStatus === 'PORTFOLIO_VERIFIED' || fund.portfolioStatus === 'HISTORICAL_DISCLOSURE_ONLY';
    if (hasFilings) {
      const famAum = familyAumMap.get(familyKey(fund.amcId, fund.schemeName));
      if (famAum !== undefined && famAum !== null && famAum > 0) {
        familyAum = famAum;
      } else if (fund.aumCrores !== null) {
        familyAum = toNumber(fund.aumCrores);
      }
      schemePortfolioDate = schemeDateMap.get(fund.id) || null;
    }
    return formatFund({
      ...fund,
      familyAumCrores: familyAum,
      portfolioDate: schemePortfolioDate,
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

  // Check if historical baseline disclosures exist for this fund (< 2026-01-01)
  const historicalHolding = await prisma.fundHolding.findFirst({
    where: {
      mutualFundId: fund.id,
      portfolioMonth: { lt: new Date('2026-01-01T00:00:00.000Z') },
    },
    select: { id: true },
  });
  const hasHistoricalDisclosure = Boolean(historicalHolding);

  // Fetch all sibling variants in the same fund family (Direct/Regular, Growth/IDCW)
  const canonicalFamily = extractFundFamilyName(fund.schemeName).toLowerCase();
  const amcFunds = await prisma.mutualFund.findMany({
    where: { amcId: fund.amcId },
    select: {
      id: true,
      schemeCode: true,
      isin: true,
      schemeName: true,
      planType: true,
      optionType: true,
      latestNav: true,
      navDate: true,
      expenseRatio: true,
      portfolioStatus: true,
      aumCrores: true,
    },
    orderBy: [
      { planType: 'asc' },
      { optionType: 'asc' },
      { id: 'asc' },
    ],
  });
  const rawFamilyVariants = amcFunds.filter(
    (f) => extractFundFamilyName(f.schemeName).toLowerCase() === canonicalFamily
  );

  const familyVariants = rawFamilyVariants.map((v) => ({
    id: v.id,
    schemeCode: v.schemeCode,
    isin: v.isin,
    schemeName: v.schemeName,
    planType: v.planType,
    optionType: v.optionType,
    latestNav: toNumber(v.latestNav),
    navDate: formatDate(v.navDate),
    expenseRatio: toNumber(v.expenseRatio),
    portfolioStatus: v.portfolioStatus,
    aumCrores: toNumber(v.aumCrores),
    isCurrentPlan: v.id === fund.id,
  }));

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
    const assetType = getEffectiveAssetType(sec);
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
      identifierType: getIdentifierType(sec.isin),
      isSynthetic: Boolean(sec.isin?.startsWith('SYN-')),
      name: sec.name,
      ticker: sec.ticker,
      sector: sec.sector,
      assetType,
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

  const isCurrentVerified = fund.portfolioStatus === 'PORTFOLIO_VERIFIED';
  const isHistoricalOnly = fund.portfolioStatus === 'HISTORICAL_DISCLOSURE_ONLY' || (Boolean(portfolioMonth) && formatDate(portfolioMonth) < '2026-01-01');
  const hasFilings = isCurrentVerified || isHistoricalOnly;

  let familyAumCrores = null;
  if (hasFilings) {
    if (fund.aumCrores !== null) {
      familyAumCrores = toNumber(fund.aumCrores);
    } else {
      // Look up official family AUM from a verified sibling with reliable verified family relationship (same amcId and schemeName)
      const sibling = await prisma.mutualFund.findFirst({
        where: {
          amcId: fund.amcId,
          schemeName: fund.schemeName,
          portfolioStatus: { in: ['PORTFOLIO_VERIFIED', 'HISTORICAL_DISCLOSURE_ONLY'] },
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
    : (hasFilings ? null : toNumber(fund.aumCrores));

  const isOptionAumDisclosed = Boolean(planAumCrores !== null);

  const verifiedPortfolioDate = (hasFilings && portfolioMonth) ? formatDate(portfolioMonth) : null;

  const formattedFund = {
    ...formatFund({
      ...fund,
      familyAumCrores,
      planAumCrores,
      portfolioDate: verifiedPortfolioDate,
      hasHistoricalDisclosure,
    }),
    hasHistoricalDisclosure,
    portfolioMonth: verifiedPortfolioDate,
    totalHoldingsCount: formattedHoldings.length,
    portfolioMarketValueCrores,
    familyAumCrores,
    isFamilyAum: hasFilings,
    planAumCrores,
    isOptionAumDisclosed,
    familyVariants,
    variantCount: familyVariants.length,
  };

  return {
    fund: formattedFund,
    allocationSummary,
    holdings: formattedHoldings,
  };
}
