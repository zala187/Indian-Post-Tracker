const { PrismaClient } = require('@prisma/client');

const TEST_DB_URL = 'postgresql://postgres:7043@localhost:5432/mf_tracker_task4_isolated?schema=public';
const prisma = new PrismaClient({ datasources: { db: { url: TEST_DB_URL } } });

async function inspectUnavailable() {
  const amcIds = [3, 4, 34, 12];
  for (const id of amcIds) {
    const amc = await prisma.amc.findUnique({ where: { id } });
    const unav = await prisma.mutualFund.findMany({
      where: { amcId: id, portfolioStatus: 'PORTFOLIO_UNAVAILABLE' },
      select: { id: true, schemeCode: true, schemeName: true, planType: true, optionType: true, category: true }
    });
    console.log(`\n========================================`);
    console.log(`AMC [${id}] ${amc.name} (${amc.code}): ${unav.length} UNAVAILABLE schemes`);
    
    // Group by scheme name base
    const baseMap = new Map();
    for (const u of unav) {
      const base = u.schemeName.replace(/\s*-\s*(Direct|Regular).*$/i, '').trim();
      if (!baseMap.has(base)) baseMap.set(base, []);
      baseMap.get(base).push(u);
    }
    console.log(`Distinct scheme families: ${baseMap.size}`);
    let count = 0;
    for (const [base, list] of baseMap.entries()) {
      if (count++ < 10) {
        console.log(`  Family: "${base}" (${list.length} schemes) -> e.g. ${list.map(s => s.schemeCode).join(', ')}`);
      }
    }
  }
  await prisma.$disconnect();
}

inspectUnavailable().catch(console.error);
