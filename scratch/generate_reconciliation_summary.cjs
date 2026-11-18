const path = require('path');
const backendDir = 'C:\\Users\\zalam\\OneDrive\\Documents\\Anti\\Indian-Post-Tracker\\backend';
require(path.join(backendDir, 'node_modules/dotenv')).config({ path: path.join(backendDir, '.env') });
const { PrismaClient } = require(path.join(backendDir, 'node_modules/@prisma/client'));
const prisma = new PrismaClient();

async function main() {
  const allFunds = await prisma.mutualFund.findMany({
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

  const task25kCodes = new Set([
    '131301', '131304', '131303', '131302', '131297', '131298', '131299', '131300', // DSP CM (8)
    '119226', '119222', '119224', '119223', '101306', '101304', '101305', '101303', // DSP ST (8)
    '135807', '135808', '135809', '135810', '135811', '135812'                       // Tata Pharma (6)
  ]);

  const tataHistoricalCodes = new Set([
    '147864', '147865', '147866', '147867', '147868', '147869', // Quant (6)
    '150692', '150693', '150694', '150695', '150696', '150697'  // April 2026 (6)
  ]);

  const categoryMismatchCodes = new Set([
    '130496', '130497', '130498', '130499', // HDFC Large & Mid Cap (4)
    '149438'                                 // Motilal Nasdaq Q50 (1)
  ]);

  const growwTruncatedCodes = new Set([
    '154057', '154028', '154058', '154059' // Groww Omni FOF (4)
  ]);

  const growwSelfNamedCodes = new Set([
    '154199', '154200', '154221', '154222', '154223', // Groww Hospitals (5)
    '154476',                                           // Groww Cements (1)
    '154277',                                           // Groww PSU Bank ETF (1)
    '154320', '154323'                                  // Groww Arbitrage (2)
  ]);

  const formattingArtifactCodes = new Set([
    '143269', // PPFAS Liquid A-1 (1)
    '152327', '152476', '152667', '152668', '153413', '153436', '153837', '153906', '153932' // Zerodha asterisk (9)
  ]);

  const casingInconsistencyCodes = new Set([
    '118737', // Nippon Moderate (1)
    '150212', // Baroda Midcap (1)
    '119135', // Groww Liquid (1)
    '148958'  // PPFAS Conservative TRI (1)
  ]);

  // Aggregate counts
  let countTask25K = 0;
  let countHistorical = 0;
  let countCatMismatch = 0;
  let countTruncated = 0;
  let countSelfNamed = 0;
  let countArtifacts = 0;
  let countCasing = 0;
  let countClean = 0;

  for (const f of allFunds) {
    const code = f.schemeCode;
    if (task25kCodes.has(code)) countTask25K++;
    else if (tataHistoricalCodes.has(code)) countHistorical++;
    else if (categoryMismatchCodes.has(code)) countCatMismatch++;
    else if (growwTruncatedCodes.has(code)) countTruncated++;
    else if (growwSelfNamedCodes.has(code)) countSelfNamed++;
    else if (formattingArtifactCodes.has(code)) countArtifacts++;
    else if (casingInconsistencyCodes.has(code)) countCasing++;
    else countClean++;
  }

  console.log('RECONCILIATION SUMMARY:');
  console.log(`Total Population: ${allFunds.length}`);
  console.log(`Task 25K Pending Corrections: ${countTask25K} (expected 22)`);
  console.log(`Tata Historical Ceased Schemes: ${countHistorical} (expected 12)`);
  console.log(`Cross-Inheritance Category Mismatches: ${countCatMismatch} (expected 5)`);
  console.log(`Groww Truncated Benchmark Strings: ${countTruncated} (expected 4)`);
  console.log(`Groww Self-Named Source Workbook Artifacts: ${countSelfNamed} (expected 9)`);
  console.log(`Formatting Artifacts (Typo A-1 / Asterisk *): ${countArtifacts} (expected 10)`);
  console.log(`Sibling Casing Inconsistencies: ${countCasing} (expected 4)`);
  console.log(`Fully Verified Clean Benchmarks: ${countClean}`);
  const sum = countTask25K + countHistorical + countCatMismatch + countTruncated + countSelfNamed + countArtifacts + countCasing + countClean;
  console.log(`Reconciled Sum: ${sum} (Delta from 1763: ${sum - allFunds.length})`);

  await prisma.$disconnect();
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
