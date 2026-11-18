const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function checkAllPlanMatches() {
  const { adapterRegistry } = await import('../src/scraper/adapters/AdapterRegistry.js');
  const activeAdapters = adapterRegistry.getActiveAdaptersWithWorkbooks();

  console.log('=== Checking Total Scheme Potential (Direct & Regular, Growth & IDCW) ===\n');

  let grandTotalPotential = 0;
  for (const adapter of activeAdapters) {
    const allAmcSchemes = await prisma.mutualFund.findMany({
      where: { amc: { code: adapter.amcCode } },
      select: {
        id: true,
        schemeCode: true,
        schemeName: true,
        planType: true,
        optionType: true,
        portfolioStatus: true,
      }
    });

    console.log(`AMC [${adapter.amcCode}] ${adapter.amcName}:`);
    console.log(`  Total schemes in DB for this AMC: ${allAmcSchemes.length}`);
    console.log(`  Currently verified: ${allAmcSchemes.filter(s => s.portfolioStatus === 'PORTFOLIO_VERIFIED').length}`);
    grandTotalPotential += allAmcSchemes.length;
  }

  console.log(`\nGrand Total Schemes across these 10 active AMCs: ${grandTotalPotential}`);
  await prisma.$disconnect();
}

checkAllPlanMatches().catch(console.error);
