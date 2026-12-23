const { PrismaClient } = require('@prisma/client');

const TEST_DB_URL = 'postgresql://postgres:7043@localhost:5432/mf_tracker_task4_isolated?schema=public';
const prisma = new PrismaClient({ datasources: { db: { url: TEST_DB_URL } } });

async function checkVerified() {
  const amcIds = [47, 24, 12, 1, 2];
  for (const id of amcIds) {
    const verified = await prisma.mutualFund.findMany({
      where: { amcId: id, portfolioStatus: 'PORTFOLIO_VERIFIED' },
      select: {
        id: true,
        schemeCode: true,
        schemeName: true,
        planType: true,
        optionType: true,
        _count: { select: { holdings: true } }
      }
    });
    console.log(`\nAMC [${id}] Verified Schemes (${verified.length}):`);
    verified.forEach(s => console.log(`  - [${s.id}] ${s.schemeCode} | ${s.schemeName} (${s.planType} ${s.optionType}) -> Holdings: ${s._count.holdings}`));
  }
  await prisma.$disconnect();
}

checkVerified().catch(console.error);
