const { PrismaClient, Prisma } = require('../backend/node_modules/@prisma/client');
const prisma = new PrismaClient();

async function testFix() {
  const query = {};
  const sortOrder = 'asc';
  const skip = 0;
  const limit = 25;

  const orderClause = sortOrder === 'asc' ? Prisma.sql`ASC NULLS LAST` : Prisma.sql`DESC NULLS LAST`;

  const rows = await prisma.$queryRaw`
    WITH fam AS (
      SELECT amc_id, scheme_name, MAX(aum_crores) AS family_aum
      FROM mutual_funds
      WHERE portfolio_status = 'PORTFOLIO_VERIFIED'
      GROUP BY amc_id, scheme_name
    )
    SELECT m.id, m.scheme_code, m.scheme_name, m.portfolio_status,
      COALESCE(fam.family_aum, m.aum_crores) AS computed_family_aum
    FROM mutual_funds m
    LEFT JOIN amcs a ON a.id = m.amc_id
    LEFT JOIN fam ON fam.amc_id = m.amc_id AND fam.scheme_name = m.scheme_name
      AND m.portfolio_status = 'PORTFOLIO_VERIFIED'
    ORDER BY COALESCE(fam.family_aum, m.aum_crores) ${orderClause}, m.scheme_name ASC, m.id ASC
    LIMIT ${limit} OFFSET ${skip};
  `;

  console.log('Results with fix (Top 25 ASC):');
  let hasNullInFirst25 = false;
  rows.forEach((r, idx) => {
    if (r.computed_family_aum === null) hasNullInFirst25 = true;
    console.log(`[${idx}] ID: ${r.id}, Code: ${r.scheme_code}, Status: ${r.portfolio_status}, FamilyAUM: ${r.computed_family_aum}`);
  });
  console.log(`Any NULL in top 25: ${hasNullInFirst25}`);
}

testFix().catch(console.error).finally(() => prisma.$disconnect());
