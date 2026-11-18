const path = require('path');
const backendDir = 'C:\\Users\\zalam\\OneDrive\\Documents\\Anti\\Indian-Post-Tracker\\backend';
require(path.join(backendDir, 'node_modules/dotenv')).config({ path: path.join(backendDir, '.env') });
const { PrismaClient } = require(path.join(backendDir, 'node_modules/@prisma/client'));
const prisma = new PrismaClient();

const targetCodes = [
  // Tier 3: Category / Cross-Inheritance (5)
  '130496', '130497', '130498', '130499', '149438',
  // Tier 4: Truncated Ingestion Strings (4)
  '154028', '154057', '154058', '154059',
  // Tier 5: AMC Source Workbook Self-Naming (9)
  '154199', '154200', '154221', '154222', '154223',
  '154476', '154277', '154320', '154323',
  // Tier 6: Formatting & Typo Artifacts (10)
  '143269',
  '152327', '152476', '152667', '152668', '153413', '153436', '153837', '153906', '153932'
];

async function main() {
  console.log(`Checking ${targetCodes.length} target codes...`);
  const set = new Set(targetCodes);
  if (set.size !== targetCodes.length) {
    console.error('DUPLICATE CODES DETECTED!');
  } else {
    console.log('All 28 codes are strictly unique.');
  }

  const funds = await prisma.mutualFund.findMany({
    where: { schemeCode: { in: targetCodes } },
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
    orderBy: { schemeCode: 'asc' }
  });

  console.log(`Retrieved ${funds.length} funds from database (expected 28).`);
  
  // Map back in the exact order of targetCodes
  const codeMap = new Map(funds.map(f => [f.schemeCode, f]));
  const missing = targetCodes.filter(c => !codeMap.has(c));
  if (missing.length > 0) {
    console.error('MISSING CODES:', missing);
  } else {
    console.log('All 28 target codes confirmed present in mf_tracker_v2.');
  }

  await prisma.$disconnect();
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
