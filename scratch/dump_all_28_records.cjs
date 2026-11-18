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

  const codeMap = new Map(funds.map(f => [f.schemeCode, f]));
  const fullList = targetCodes.map((code, idx) => {
    const f = codeMap.get(code);
    return {
      index: idx + 1,
      schemeCode: f.schemeCode,
      schemeName: f.schemeName,
      planType: f.planType,
      optionType: f.optionType,
      category: f.category,
      amcCode: f.amc.code,
      amcName: f.amc.name,
      currentBenchmark: f.benchmark
    };
  });

  console.log(JSON.stringify(fullList, null, 2));
  await prisma.$disconnect();
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
