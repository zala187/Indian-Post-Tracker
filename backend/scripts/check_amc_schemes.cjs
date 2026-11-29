const { PrismaClient } = require('@prisma/client');

const TEST_DB_URL = 'postgresql://postgres:7043@localhost:5432/mf_tracker_task4_isolated?schema=public';
const prisma = new PrismaClient({ datasources: { db: { url: TEST_DB_URL } } });

async function checkSchemes() {
  const amcIds = [47, 24, 12, 1, 2];
  for (const id of amcIds) {
    const amc = await prisma.amc.findUnique({ where: { id } });
    const schemes = await prisma.mutualFund.findMany({
      where: { amcId: id },
      select: {
        id: true,
        schemeCode: true,
        isin: true,
        schemeName: true,
        category: true,
        planType: true,
        optionType: true,
        portfolioStatus: true,
        aumCrores: true
      },
      orderBy: { id: 'asc' }
    });
    console.log(`\n========================================`);
    console.log(`AMC [${id}] ${amc ? amc.name : 'Unknown'} (${amc ? amc.code : ''}) - Total Schemes: ${schemes.length}`);
    const verified = schemes.filter(s => s.portfolioStatus === 'PORTFOLIO_VERIFIED');
    const unavailable = schemes.filter(s => s.portfolioStatus === 'PORTFOLIO_UNAVAILABLE');
    console.log(`  Verified: ${verified.length}, Unavailable: ${unavailable.length}`);
    console.log(`  Sample Unavailable Schemes (first 10):`);
    console.table(unavailable.slice(0, 10).map(s => ({
      id: s.id,
      code: s.schemeCode,
      isin: s.isin,
      name: s.schemeName.substring(0, 50),
      plan: s.planType,
      option: s.optionType
    })));
  }
  await prisma.$disconnect();
}

checkSchemes().catch(console.error);
