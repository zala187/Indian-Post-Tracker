const path = require('path');
const backendDir = 'C:\\Users\\zalam\\OneDrive\\Documents\\Anti\\Indian-Post-Tracker\\backend';
require(path.join(backendDir, 'node_modules/dotenv')).config({ path: path.join(backendDir, '.env') });
const { PrismaClient } = require(path.join(backendDir, 'node_modules/@prisma/client'));
const prisma = new PrismaClient();

async function main() {
  const bseBenchmarks = await prisma.$queryRaw`
    SELECT benchmark, amc_id, COUNT(*)::int as count
    FROM mutual_funds
    WHERE benchmark ILIKE '%BSE%'
    GROUP BY benchmark, amc_id
    ORDER BY benchmark;
  `;
  console.log('All BSE benchmarks in mutual_funds:');
  console.table(bseBenchmarks);

  // Specifically check Tata MF benchmarks
  const tataBenchmarks = await prisma.$queryRaw`
    SELECT benchmark, COUNT(*)::int as count
    FROM mutual_funds
    WHERE amc_id = 16 AND benchmark IS NOT NULL
    GROUP BY benchmark
    ORDER BY benchmark;
  `;
  console.log('Tata MF benchmarks in DB:');
  console.table(tataBenchmarks);

  await prisma.$disconnect();
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
