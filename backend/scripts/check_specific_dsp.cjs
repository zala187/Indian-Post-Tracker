const { PrismaClient } = require('@prisma/client');

const TEST_DB_URL = 'postgresql://postgres:7043@localhost:5432/mf_tracker_task4_isolated?schema=public';
const prisma = new PrismaClient({ datasources: { db: { url: TEST_DB_URL } } });

async function checkSpecificDsp() {
  const names = [
    'Sep 2027',
    'Benchmark G-Sec ETF',
    'Series - 270',
    'US Specific Debt',
    'Financial Services Sectoral'
  ];

  for (const n of names) {
    const res = await prisma.mutualFund.findMany({
      where: { amcId: 12, schemeName: { contains: n, mode: 'insensitive' } },
      select: { id: true, schemeCode: true, schemeName: true, planType: true, optionType: true, portfolioStatus: true, _count: { select: { holdings: true } } }
    });
    console.log(`\nSearch "${n}":`);
    res.forEach(r => console.log(`  - [${r.id}] ${r.schemeCode} | ${r.schemeName} (${r.planType} ${r.optionType}) -> ${r.portfolioStatus} (Holdings: ${r._count.holdings})`));
  }

  await prisma.$disconnect();
}

checkSpecificDsp().catch(console.error);
