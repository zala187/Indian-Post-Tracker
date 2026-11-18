const path = require('path');
const backendDir = 'C:\\Users\\zalam\\OneDrive\\Documents\\Anti\\Indian-Post-Tracker\\backend';
require(path.join(backendDir, 'node_modules/dotenv')).config({ path: path.join(backendDir, '.env') });
const { PrismaClient } = require(path.join(backendDir, 'node_modules/@prisma/client'));
const prisma = new PrismaClient();

async function main() {
  const barodaFunds = await prisma.mutualFund.findMany({
    where: { amc: { code: 'baroda-bnp-paribas-mf' }, benchmark: { not: null } },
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

  console.log(`Total Baroda funds with benchmark: ${barodaFunds.length}`);
  
  // Check casing
  const casingMap = {};
  for (const f of barodaFunds) {
    const lower = f.benchmark.toLowerCase().trim();
    if (!casingMap[lower]) casingMap[lower] = new Set();
    casingMap[lower].add(f.benchmark);
  }

  const multiCasing = Object.entries(casingMap).filter(([k, s]) => s.size > 1);
  console.log('Baroda benchmarks with multiple casing variants:');
  console.log(multiCasing.map(([k, s]) => Array.from(s)));

  await prisma.$disconnect();
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
