const { PrismaClient } = require('../backend/node_modules/@prisma/client');
const prisma = new PrismaClient();

async function inspectUnverified() {
  // Query unverified schemes by AMC
  const unverifiedFunds = await prisma.mutualFund.findMany({
    where: { portfolioStatus: { not: 'PORTFOLIO_VERIFIED' } },
    include: {
      amc: true
    }
  });

  console.log(`Total unverified funds in DB: ${unverifiedFunds.length}`);

  const byAmc = {};
  for (const f of unverifiedFunds) {
    const code = f.amc?.code || 'unknown';
    if (!byAmc[code]) {
      byAmc[code] = {
        name: f.amc?.name,
        count: 0,
        categories: {},
        planTypes: {},
        sampleSchemes: []
      };
    }
    byAmc[code].count++;
    byAmc[code].categories[f.category] = (byAmc[code].categories[f.category] || 0) + 1;
    byAmc[code].planTypes[f.planType || 'Unknown'] = (byAmc[code].planTypes[f.planType || 'Unknown'] || 0) + 1;
    if (byAmc[code].sampleSchemes.length < 3) {
      byAmc[code].sampleSchemes.push({
        code: f.schemeCode,
        name: f.schemeName,
        plan: f.planType,
        opt: f.optionType,
        category: f.category,
        isin: f.isin
      });
    }
  }

  // Sort AMCs by count descending
  const sorted = Object.entries(byAmc).sort((a, b) => b[1].count - a[1].count);

  console.log('\n--- TOP 10 UNVERIFIED AMCS ---');
  sorted.slice(0, 10).forEach(([code, data], idx) => {
    console.log(`${idx + 1}. [${code}] ${data.name}: ${data.count} unverified schemes`);
    console.log(`   Top Categories:`, Object.entries(data.categories).slice(0, 3).map(([k, v]) => `${k} (${v})`).join(', '));
    console.log(`   Sample Scheme:`, data.sampleSchemes[0]);
  });

  await prisma.$disconnect();
}

inspectUnverified().catch(console.error);
