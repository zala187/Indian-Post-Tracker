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
      amc: { select: { code: true } }
    },
    orderBy: [{ amc: { code: 'asc' } }, { schemeCode: 'asc' }]
  });

  console.log(`Checking category vs benchmark for ${funds.length} funds...`);

  const categoryAnomalies = [];
  for (const f of funds) {
    const cat = (f.category || '').toLowerCase();
    const name = f.schemeName.toLowerCase();
    const bm = f.benchmark.toLowerCase();

    // 1. Large & Mid Cap fund having Midcap 150 benchmark instead of LargeMidcap 250
    if (cat.includes('large & mid') && bm.includes('midcap 150') && !bm.includes('large')) {
      categoryAnomalies.push({ issue: 'Large & Mid Cap fund mapped to Midcap 150', fund: f });
    }

    // 2. Q50 fund mapped to Nasdaq 100
    if (name.includes('q50') && bm.includes('100') && !bm.includes('q50')) {
      categoryAnomalies.push({ issue: 'Q50 fund mapped to 100', fund: f });
    }

    // 3. Small Cap fund having Nifty 50 or Large Cap benchmark
    if (cat.includes('small cap') && (bm.includes('nifty 50 tri') || bm.includes('nifty 100'))) {
      categoryAnomalies.push({ issue: 'Small Cap fund mapped to Large Cap benchmark', fund: f });
    }

    // 4. Liquid fund having Short Term or Gilt benchmark
    if (cat.includes('liquid fund') && (bm.includes('short duration') || bm.includes('gilt') || bm.includes('ultra short'))) {
      categoryAnomalies.push({ issue: 'Liquid fund mapped to non-liquid benchmark', fund: f });
    }

    // 5. Overnight fund having Liquid or Short Term benchmark
    if (cat.includes('overnight fund') && (bm.includes('short duration') || bm.includes('liquid debt'))) {
      categoryAnomalies.push({ issue: 'Overnight fund mapped to non-overnight benchmark', fund: f });
    }
  }

  console.log(`Found ${categoryAnomalies.length} category-level anomalies:`);
  console.table(categoryAnomalies.map(x => ({
    issue: x.issue,
    code: x.fund.schemeCode,
    amc: x.fund.amc.code,
    name: x.fund.schemeName,
    cat: x.fund.category,
    bm: x.fund.benchmark
  })));

  await prisma.$disconnect();
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
