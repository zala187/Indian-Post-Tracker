const { PrismaClient } = require('@prisma/client');

const TEST_DB_URL = 'postgresql://postgres:7043@localhost:5432/mf_tracker_task4_isolated?schema=public';
const prisma = new PrismaClient({ datasources: { db: { url: TEST_DB_URL } } });

async function main() {
  const query = `
    SELECT a.id, a.code, a.name, 
           count(m.id)::int as total_schemes,
           count(m.id) FILTER (WHERE m.portfolio_status = 'PORTFOLIO_VERIFIED')::int as verified_schemes,
           count(m.id) FILTER (WHERE m.portfolio_status = 'PORTFOLIO_UNAVAILABLE')::int as unavailable_schemes
    FROM amcs a
    LEFT JOIN mutual_funds m ON m.amc_id = a.id
    GROUP BY a.id, a.code, a.name
    ORDER BY a.id;
  `;

  const rows = await prisma.$queryRawUnsafe(query);
  console.log(`Total AMCs: ${rows.length}`);
  const unverified = rows.filter(r => r.unavailable_schemes > 0);
  console.log(`AMCs with unavailable schemes: ${unverified.length}`);
  console.table(unverified.slice(0, 30));
  if (unverified.length > 30) {
    console.table(unverified.slice(30));
  }

  await prisma.$disconnect();
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
