const path = require('path');
const fs = require('fs');
const xlsx = require('../backend/node_modules/xlsx');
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
      amc: { select: { code: true, name: true } }
    },
    orderBy: [{ amc: { code: 'asc' } }, { schemeCode: 'asc' }]
  });

  console.log(`Total funds audited: ${funds.length}`);

  // Summary by AMC
  const amcGroups = {};
  for (const f of funds) {
    const code = f.amc ? f.amc.code : 'UNKNOWN';
    if (!amcGroups[code]) amcGroups[code] = [];
    amcGroups[code].push(f);
  }

  for (const [code, list] of Object.entries(amcGroups)) {
    console.log(`\n==============================================`);
    console.log(`AMC: ${code} (${list.length} schemes)`);
    console.log(`==============================================`);
    
    // Check if any benchmark has trailing/leading whitespace or strange characters
    let whitespaceIssues = 0;
    let nullLike = 0;
    const distinctBm = new Set();
    for (const f of list) {
      if (f.benchmark !== f.benchmark.trim()) whitespaceIssues++;
      if (['null', 'n/a', 'none', '-', ''].includes(f.benchmark.toLowerCase().trim())) nullLike++;
      distinctBm.add(f.benchmark.trim());
    }
    console.log(`Distinct benchmark strings: ${distinctBm.size}`);
    console.log(`Whitespace formatting issues: ${whitespaceIssues}`);
    console.log(`Null-like / empty values: ${nullLike}`);
  }

  await prisma.$disconnect();
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
