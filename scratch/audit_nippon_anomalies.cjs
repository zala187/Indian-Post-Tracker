const path = require('path');
const backendDir = 'C:\\Users\\zalam\\OneDrive\\Documents\\Anti\\Indian-Post-Tracker\\backend';
require(path.join(backendDir, 'node_modules/dotenv')).config({ path: path.join(backendDir, '.env') });
const { PrismaClient } = require(path.join(backendDir, 'node_modules/@prisma/client'));
const prisma = new PrismaClient();

async function main() {
  const nipponFunds = await prisma.mutualFund.findMany({
    where: { amc: { code: 'nippon-mf' }, benchmark: { not: null } },
    select: {
      id: true,
      schemeCode: true,
      schemeName: true,
      category: true,
      planType: true,
      optionType: true,
      benchmark: true
    },
    orderBy: { schemeCode: 'asc' }
  });

  console.log(`Total Nippon funds with benchmark: ${nipponFunds.length}`);
  
  // Check for trailing/leading whitespace or casing anomalies
  const casingMap = {};
  for (const f of nipponFunds) {
    const lower = f.benchmark.toLowerCase().trim();
    if (!casingMap[lower]) casingMap[lower] = new Set();
    casingMap[lower].add(f.benchmark);
  }

  const multiCasing = Object.entries(casingMap).filter(([k, s]) => s.size > 1);
  console.log('Nippon benchmarks with multiple casing variants:');
  console.log(multiCasing.map(([k, s]) => Array.from(s)));

  await prisma.$disconnect();
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
