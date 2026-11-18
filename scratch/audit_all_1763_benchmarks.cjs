const path = require('path');
const backendDir = 'C:\\Users\\zalam\\OneDrive\\Documents\\Anti\\Indian-Post-Tracker\\backend';
require(path.join(backendDir, 'node_modules/dotenv')).config({ path: path.join(backendDir, '.env') });
const { PrismaClient } = require(path.join(backendDir, 'node_modules/@prisma/client'));
const prisma = new PrismaClient();

async function main() {
  const totalFunds = await prisma.mutualFund.count();
  const benchmarkedFunds = await prisma.mutualFund.findMany({
    where: { benchmark: { not: null } },
    select: {
      id: true,
      schemeCode: true,
      schemeName: true,
      category: true,
      planType: true,
      optionType: true,
      benchmark: true,
      amc: { select: { id: true, code: true, name: true } }
    },
    orderBy: { id: 'asc' }
  });

  console.log(`Total mutual funds in DB: ${totalFunds}`);
  console.log(`Total funds with benchmark NOT NULL: ${benchmarkedFunds.length}`);

  // AMC breakdown
  const amcCounts = {};
  for (const f of benchmarkedFunds) {
    const amcCode = f.amc ? f.amc.code : 'UNKNOWN';
    amcCounts[amcCode] = (amcCounts[amcCode] || 0) + 1;
  }

  console.log('\n--- AMC BREAKDOWN OF BENCHMARK-MAPPED FUNDS ---');
  console.table(amcCounts);

  await prisma.$disconnect();
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
