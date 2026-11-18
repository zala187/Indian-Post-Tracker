const { PrismaClient } = require('../backend/node_modules/@prisma/client');
const prisma = new PrismaClient();

async function run() {
  const start = Date.now();
  const rows = await prisma.$queryRaw`
    WITH fam AS (
      SELECT amc_id, scheme_name, MAX(aum_crores) AS family_aum
      FROM mutual_funds
      WHERE portfolio_status = 'PORTFOLIO_VERIFIED'
      GROUP BY amc_id, scheme_name
    )
    SELECT m.id, COALESCE(fam.family_aum, m.aum_crores) as faum
    FROM mutual_funds m
    LEFT JOIN fam ON fam.amc_id = m.amc_id AND fam.scheme_name = m.scheme_name
    ORDER BY COALESCE(fam.family_aum, m.aum_crores) DESC NULLS LAST, m.scheme_name ASC, m.id ASC
    LIMIT 25 OFFSET 0;
  `;
  const duration = Date.now() - start;
  console.log(`WITH fam query took ${duration}ms, returned ${rows.length} rows`);
  console.log('Top 5:', rows.slice(0, 5));
}

run().catch(console.error).finally(() => prisma.$disconnect());
