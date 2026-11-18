const path = require('path');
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

  console.log(`Total benchmarked funds: ${funds.length}`);

  const byAmc = {};
  for (const f of funds) {
    const code = f.amc ? f.amc.code : 'UNKNOWN';
    if (!byAmc[code]) byAmc[code] = [];
    byAmc[code].push(f);
  }

  for (const [code, list] of Object.entries(byAmc)) {
    console.log(`\n=== AMC: ${code} (${list.length} funds) ===`);
    const benchmarks = {};
    for (const f of list) {
      benchmarks[f.benchmark] = (benchmarks[f.benchmark] || 0) + 1;
    }
    console.log(`Unique benchmarks count: ${Object.keys(benchmarks).length}`);
    const sample = Object.entries(benchmarks).slice(0, 5);
    for (const [bm, cnt] of sample) {
      console.log(`  - "${bm}": ${cnt} schemes`);
    }
    if (Object.keys(benchmarks).length > 5) {
      console.log(`  ... and ${Object.keys(benchmarks).length - 5} more benchmarks`);
    }
  }

  await prisma.$disconnect();
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
