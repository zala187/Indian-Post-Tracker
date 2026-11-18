const { PrismaClient } = require('../backend/node_modules/@prisma/client');
const prisma = new PrismaClient();

async function run() {
  const start = Date.now();
  const rows = await prisma.$queryRaw`
    SELECT m.id
    FROM mutual_funds m
    ORDER BY COALESCE(
      (SELECT MAX(m2.aum_crores) FROM mutual_funds m2 WHERE m2.amc_id = m.amc_id AND m2.scheme_name = m.scheme_name AND m2.portfolio_status = 'PORTFOLIO_VERIFIED'),
      m.aum_crores
    ) DESC NULLS LAST, m.scheme_name ASC, m.id ASC
    LIMIT 25 OFFSET 0;
  `;
  const duration = Date.now() - start;
  console.log(`Query took ${duration}ms, returned ${rows.length} rows`);
  console.log('Top 5 IDs:', rows.slice(0, 5));
}

run().catch(console.error).finally(() => prisma.$disconnect());
