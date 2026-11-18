const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient({
  datasources: {
    db: {
      url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker_v2?schema=public'
    }
  }
});

async function main() {
  const codes25 = [
    '122639', '118989', '119018', '119598', '118668',
    '143269', '147481', '148958', '119727', '119721',
    '153738', '118778', '118632', '118650', '118589',
    '119133', '150212', '118759', '118763', '118724',
    '118692', '118784', '118678', '141808', '150159'
  ];

  console.log('Codes count:', codes25.length);

  // Let's check sync logs for these 25 funds around Nov 5
  // Also check if any other 25 funds existed or what reports said
  const funds = await prisma.mutualFund.findMany({
    where: { schemeCode: { in: codes25 } },
    include: {
      holdings: true,
      syncLogs: { orderBy: { startedAt: 'asc' } }
    }
  });

  let sumCurrent = 0;
  for (const f of funds) {
    sumCurrent += f.holdings.length;
  }
  console.log('Current holdings in these 25 funds:', sumCurrent);

  // Let's check early sync logs
  // Notice in the log output earlier:
  // 122639 started with 9 (demo seed), then 102
  // 118989 started with 11 (demo seed), then 49, then 81
  // What were the sync logs around Nov 5 18:03?
  let sumFirstSuccessful = 0;
  for (const f of funds) {
    const validLog = f.syncLogs.find(l => l.startedAt < new Date('2026-11-05T18:15:00.000Z') && l.status === 'SUCCESS' && l.recordsProcessed > 15);
    const recs = validLog ? validLog.recordsProcessed : f.holdings.length;
    sumFirstSuccessful += recs;
    console.log(`[${f.schemeCode}] ${f.schemeName.slice(0, 25)}: current=${f.holdings.length}, logRecs=${validLog?.recordsProcessed}`);
  }
  console.log('Sum first successful around Nov 5 18:03:', sumFirstSuccessful);

  // Let's also check if 1,784 holdings comes from a specific set of 25 funds!
  // Let's search all combinations of 25 funds from the 37 pre-Task-4 funds that sum to 1784!
  const all37 = await prisma.mutualFund.findMany({
    where: {
      portfolioStatus: 'PORTFOLIO_VERIFIED',
      schemeCode: { notIn: [
        '153064', '153060', '152389', '152392', '118585', '118701', '118791',
        '151755', '152329', '152470', '152697', '152810', '150206', '150251',
        '119354', '145396', '149141', '152254', '119135', '152431'
      ] }
    },
    include: { holdings: true }
  });

  console.log('All 37 pre-Task 4 funds count:', all37.length);

  await prisma.$disconnect();
}

main().catch(console.error);
