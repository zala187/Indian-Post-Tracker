const path = require('path');
const backendDir = 'C:\\Users\\zalam\\OneDrive\\Documents\\Anti\\Indian-Post-Tracker\\backend';
require(path.join(backendDir, 'node_modules/dotenv')).config({ path: path.join(backendDir, '.env') });
const { PrismaClient } = require(path.join(backendDir, 'node_modules/@prisma/client'));
const prisma = new PrismaClient();

async function main() {
  const amcCounts = await prisma.$queryRaw`
    SELECT 
      a.id AS amc_id,
      a.code AS amc_code,
      a.name AS amc_name,
      COUNT(m.id)::int AS total_schemes,
      COUNT(m.benchmark)::int AS benchmark_schemes
    FROM amcs a
    LEFT JOIN mutual_funds m ON m.amc_id = a.id
    GROUP BY a.id, a.code, a.name
    HAVING COUNT(m.benchmark) > 0
    ORDER BY benchmark_schemes DESC;
  `;
  console.log('AMCs with benchmark_schemes:');
  console.table(amcCounts);

  const totalBenchmarks = await prisma.mutualFund.count({ where: { benchmark: { not: null } } });
  console.log(`Total Schemes with Benchmark NOT NULL: ${totalBenchmarks}`);

  await prisma.$disconnect();
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
