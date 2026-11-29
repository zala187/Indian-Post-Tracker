const { PrismaClient } = require('@prisma/client');

const TEST_DB_URL = 'postgresql://postgres:7043@localhost:5432/mf_tracker_task4_isolated?schema=public';
const prisma = new PrismaClient({ datasources: { db: { url: TEST_DB_URL } } });

async function main() {
  const dbRes = await prisma.$queryRawUnsafe('SELECT current_database();');
  console.log('Connected to DB:', dbRes[0].current_database);

  const query = `
    SELECT a.id, a.code, a.name, 
           count(m.id)::int as total_schemes,
           count(m.id) FILTER (WHERE m.portfolio_status = 'PORTFOLIO_VERIFIED')::int as verified_schemes,
           count(m.id) FILTER (WHERE m.portfolio_status = 'PORTFOLIO_UNAVAILABLE')::int as unavailable_schemes
    FROM amcs a
    LEFT JOIN mutual_funds m ON m.amc_id = a.id
    WHERE a.id IN (1, 3, 4, 12, 21, 44, 47, 49, 62, 69, 71, 78, 93)
       OR a.name ILIKE '%Quantum%' 
       OR a.name ILIKE '%Samco%' 
       OR a.name ILIKE '%Helios%' 
       OR a.name ILIKE '%DSP%' 
       OR a.name ILIKE '%PPFAS%'
       OR a.name ILIKE '%Capitalmind%'
    GROUP BY a.id, a.code, a.name
    ORDER BY a.id;
  `;

  const rows = await prisma.$queryRawUnsafe(query);
  console.table(rows);

  await prisma.$disconnect();
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
