const { PrismaClient, Prisma } = require('../backend/node_modules/@prisma/client');
const prisma = new PrismaClient();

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
    LEFT JOIN fam ON fam.amc_id = m.amc_id AND fam.scheme_name = m.scheme_name
    ${whereClause}
    ORDER BY COALESCE(fam.family_aum, m.aum_crores) ${orderClause}, m.scheme_name ASC, m.id ASC
    LIMIT ${limit} OFFSET ${skip};
  `;

  return rows.map(r => r.id);
}

async function run() {
  console.log('1. DESC Top 5:');
  const descIds = await getFamilyAumOrderedIds({}, 'desc', 0, 5);
  const descFunds = await prisma.mutualFund.findMany({ where: { id: { in: descIds } } });
  descFunds.sort((a, b) => descIds.indexOf(a.id) - descIds.indexOf(b.id));
  descFunds.forEach(f => console.log(`  ${f.id}: ${f.schemeName} (${f.planType} ${f.optionType}) AUM: ${f.aumCrores}`));

  console.log('\n2. ASC Top 5:');
  const ascIds = await getFamilyAumOrderedIds({}, 'asc', 0, 5);
  const ascFunds = await prisma.mutualFund.findMany({ where: { id: { in: ascIds } } });
  ascFunds.sort((a, b) => ascIds.indexOf(a.id) - ascIds.indexOf(b.id));
  ascFunds.forEach(f => console.log(`  ${f.id}: ${f.schemeName} (${f.planType} ${f.optionType}) AUM: ${f.aumCrores}`));

  console.log('\n3. Baroda Filter DESC:');
  const barodaIds = await getFamilyAumOrderedIds({ search: 'Baroda BNP Paribas Large and Mid Cap fund' }, 'desc', 0, 5);
  const barodaFunds = await prisma.mutualFund.findMany({ where: { id: { in: barodaIds } } });
  barodaFunds.sort((a, b) => barodaIds.indexOf(a.id) - barodaIds.indexOf(b.id));
  barodaFunds.forEach(f => console.log(`  ${f.id}: ${f.schemeCode} ${f.schemeName} (${f.planType} ${f.optionType}) aumCrores: ${f.aumCrores}`));
}

run().catch(console.error).finally(() => prisma.$disconnect());
