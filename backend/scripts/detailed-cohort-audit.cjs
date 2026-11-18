const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient({
  datasources: {
    db: {
      url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker_v2?schema=public'
    }
  }
});

async function main() {
  console.log('=== AUDITING FUND COHORTS & BASELINE RECONCILIATION ===\n');

  // Fetch all 57 funds
  const funds = await prisma.mutualFund.findMany({
    where: { portfolioStatus: 'PORTFOLIO_VERIFIED' },
    include: {
      amc: true,
      holdings: {
        include: { security: true }
      },
      syncLogs: {
        orderBy: { startedAt: 'asc' }
      }
    },
    orderBy: { id: 'asc' }
  });

  console.log(`Total verified funds: ${funds.length}`);

  // The 20 newly imported funds from Task 4
  const task4Codes = [
    '153064', '153060', '152389', '152392', '118585', '118701', '118791',
    '151755', '152329', '152470', '152697', '152810', '150206', '150251',
    '119354', '145396', '149141', '152254', '119135', '152431'
  ];

  const groupTask4 = funds.filter(f => task4Codes.includes(f.schemeCode));
  const groupPreTask4 = funds.filter(f => !task4Codes.includes(f.schemeCode));

  console.log(`Pre-Task 4 funds count: ${groupPreTask4.length}`);
  console.log(`Task 4 newly imported funds count: ${groupTask4.length}`);

  // Let's inspect groupPreTask4 to see which were the 25 historical funds and which were the 12 added before Task 4
  // We can look at their first sync log or creation/update times
  const preTask4WithDates = groupPreTask4.map(f => {
    const firstLog = f.syncLogs[0];
    return {
      id: f.id,
      code: f.schemeCode,
      name: f.schemeName,
      amc: f.amc?.code,
      holdingsCount: f.holdings.length,
      firstLogDate: firstLog?.startedAt,
      firstLogSource: firstLog?.source
    };
  });

  preTask4WithDates.sort((a, b) => {
    const tA = a.firstLogDate ? new Date(a.firstLogDate).getTime() : 0;
    const tB = b.firstLogDate ? new Date(b.firstLogDate).getTime() : 0;
    return tA - tB;
  });

  console.log('\n--- Pre-Task 4 Funds Sorted by First Sync Date ---');
  preTask4WithDates.forEach((f, idx) => {
    console.log(`${idx + 1}. [${f.code}] ${f.name.padEnd(35)} | Holdings: ${f.holdingsCount} | Date: ${f.firstLogDate?.toISOString()} | Source: ${f.firstLogSource?.slice(0, 35)}`);
  });

  // Calculate holdings sum
  const sumPreTask4Holdings = groupPreTask4.reduce((sum, f) => sum + f.holdings.length, 0);
  const sumTask4Holdings = groupTask4.reduce((sum, f) => sum + f.holdings.length, 0);
  console.log(`\nTotal Pre-Task 4 Holdings (current count in DB): ${sumPreTask4Holdings}`);
  console.log(`Total Task 4 Newly Imported Holdings: ${sumTask4Holdings}`);
  console.log(`Total Holdings: ${sumPreTask4Holdings + sumTask4Holdings}`);

  // Securities in Pre-Task 4 vs Task 4
  const preSecIds = new Set();
  groupPreTask4.forEach(f => f.holdings.forEach(h => preSecIds.add(h.securityId)));
  console.log(`Unique securities referenced in Pre-Task 4 holdings: ${preSecIds.size}`);

  const task4SecIds = new Set();
  groupTask4.forEach(f => f.holdings.forEach(h => task4SecIds.add(h.securityId)));
  console.log(`Unique securities referenced in Task 4 new holdings: ${task4SecIds.size}`);

  const allHoldingsSecIds = new Set([...preSecIds, ...task4SecIds]);
  console.log(`Total unique securities referenced in all 57 funds holdings: ${allHoldingsSecIds.size}`);

  const totalMasterSecs = await prisma.security.count();
  console.log(`Total securities in master securities table: ${totalMasterSecs}`);

  // Inspect the 7 unreferenced securities
  const unreferencedSecs = await prisma.security.findMany({
    where: {
      fundHoldings: { none: {} }
    }
  });
  console.log(`\nUnreferenced securities in master table (${unreferencedSecs.length}):`);
  unreferencedSecs.forEach(s => {
    console.log(`  ID: ${s.id} | ISIN: ${s.isin} | Name: ${s.name} | Type: ${s.securityType}`);
  });

  await prisma.$disconnect();
}

main().catch(console.error);
