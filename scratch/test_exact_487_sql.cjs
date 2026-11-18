const { PrismaClient, Prisma } = require('../backend/node_modules/@prisma/client');
const fs = require('fs');
const prisma = new PrismaClient();

async function testExact487Sql() {
  const codes = JSON.parse(fs.readFileSync('scratch/all_487_codes.json', 'utf8'));
  console.log(`Testing SQL on exact ${codes.length} scheme codes...`);

  // Query A: Total distinct schemes matched
  const formattedCodes = codes.map(c => `'${c}'`).join(',');
  const qA = await prisma.$queryRaw`
    SELECT COUNT(*)::int AS count_matched
    FROM mutual_funds
    WHERE scheme_code IN (${Prisma.raw(formattedCodes)});
  `;
  console.log('Query A result:', qA);

  // Query B: Distribution of non-null fields among the 487 schemes
  const qB = await prisma.$queryRaw`
    SELECT 
      COUNT(benchmark)::int AS benchmark_count,
      COUNT(fund_manager)::int AS manager_count,
      COUNT(exit_load)::int AS exit_load_count,
      COUNT(CASE WHEN benchmark IS NOT NULL AND fund_manager IS NOT NULL THEN 1 END)::int AS both_bench_and_mgr
    FROM mutual_funds
    WHERE scheme_code IN (${Prisma.raw(formattedCodes)});
  `;
  console.log('Query B result:', qB);

  // Query C: Holdings and securities verification
  const qC = await prisma.$queryRaw`
    SELECT 
      (SELECT COUNT(*)::int FROM fund_holdings) AS total_holdings,
      (SELECT COUNT(*)::int FROM securities) AS total_securities,
      (SELECT COUNT(*)::int FROM mutual_funds) AS total_funds,
      (SELECT COUNT(*)::int FROM mutual_funds WHERE portfolio_status = 'PORTFOLIO_VERIFIED') AS verified_funds;
  `;
  console.log('Query C result:', qC);

  await prisma.$disconnect();
}

testExact487Sql().catch(console.error);
