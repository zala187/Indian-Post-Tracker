const path = require('path');
const fs = require('fs');
const backendDir = 'C:\\Users\\zalam\\OneDrive\\Documents\\Anti\\Indian-Post-Tracker\\backend';
require(path.join(backendDir, 'node_modules/dotenv')).config({ path: path.join(backendDir, '.env') });
const { PrismaClient } = require(path.join(backendDir, 'node_modules/@prisma/client'));
const prisma = new PrismaClient();

async function main() {
  const funds = await prisma.mutualFund.findMany({
    where: { benchmark: { not: null } },
    select: {
      id: true,
      schemeCode: true,
      schemeName: true,
      category: true,
      planType: true,
      optionType: true,
      benchmark: true,
      amcId: true,
      amc: { select: { id: true, code: true, name: true } }
    },
    orderBy: [{ amcId: 'asc' }, { schemeCode: 'asc' }]
  });

  console.log(`Auditing total ${funds.length} benchmarked funds...`);

  // Group by AMC
  const amcMap = {};
  for (const f of funds) {
    const code = f.amc ? f.amc.code : 'UNKNOWN';
    if (!amcMap[code]) amcMap[code] = [];
    amcMap[code].push(f);
  }

  for (const [code, list] of Object.entries(amcMap)) {
    console.log(`\n==================================================`);
    console.log(`AMC: ${code} (Total: ${list.length})`);
    console.log(`==================================================`);

    // Check distinct benchmarks
    const bms = {};
    for (const f of list) {
      bms[f.benchmark] = (bms[f.benchmark] || 0) + 1;
    }
    console.log('Distinct benchmarks count:', Object.keys(bms).length);
    for (const [bm, cnt] of Object.entries(bms)) {
      console.log(`  - "${bm}": ${cnt} schemes`);
    }
  }

  await prisma.$disconnect();
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
