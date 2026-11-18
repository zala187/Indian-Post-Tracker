const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient({
  datasources: {
    db: {
      url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker_v2?schema=public'
    }
  }
});

async function main() {
  const funds = await prisma.mutualFund.findMany({
    where: { portfolioStatus: 'PORTFOLIO_VERIFIED' },
    include: {
      holdings: { include: { security: true } },
      syncLogs: { orderBy: { startedAt: 'asc' } }
    },
    orderBy: { id: 'asc' }
  });

  const task4Codes = [
    '153064', '153060', '152389', '152392', '118585', '118701', '118791',
    '151755', '152329', '152470', '152697', '152810', '150206', '150251',
    '119354', '145396', '149141', '152254', '119135', '152431'
  ];

  const preTask4Funds = funds.filter(f => !task4Codes.includes(f.schemeCode));
  // Sort preTask4Funds by their first syncLog date
  preTask4Funds.sort((a, b) => {
    const tA = a.syncLogs[0]?.startedAt ? new Date(a.syncLogs[0].startedAt).getTime() : 0;
    const tB = b.syncLogs[0]?.startedAt ? new Date(b.syncLogs[0].startedAt).getTime() : 0;
    return tA - tB;
  });

  const first25 = preTask4Funds.slice(0, 25);
  const next12 = preTask4Funds.slice(25, 37);
  const task4_20 = funds.filter(f => task4Codes.includes(f.schemeCode));

  console.log(`First 25 funds: ${first25.length}`);
  const first25Holdings = first25.reduce((sum, f) => sum + f.holdings.length, 0);
  console.log(`First 25 funds holdings currently in DB: ${first25Holdings}`);

  const secFirst25 = new Set();
  first25.forEach(f => f.holdings.forEach(h => secFirst25.add(h.securityId)));
  console.log(`First 25 funds unique securities: ${secFirst25.size}`);

  console.log(`\nNext 12 funds: ${next12.length}`);
  next12.forEach(f => console.log(`  [${f.schemeCode}] ${f.schemeName} | Holdings: ${f.holdings.length} | Date: ${f.syncLogs[0]?.startedAt?.toISOString()}`));
  const next12Holdings = next12.reduce((sum, f) => sum + f.holdings.length, 0);
  console.log(`Next 12 funds holdings: ${next12Holdings}`);

  console.log(`\nTotal Pre-Task 4 holdings currently in DB: ${first25Holdings + next12Holdings}`);

  // Let's check sync logs for the 3 funds we modified in Task 4: 118692, 152033, 153693
  const modifiedCodes = ['118692', '152033', '153693', '118678'];
  for (const code of modifiedCodes) {
    const f = funds.find(x => x.schemeCode === code);
    console.log(`\nFund [${code}] ${f.schemeName}:`);
    console.log(`  Current holdings in DB: ${f.holdings.length}`);
    console.log(`  Sync logs:`);
    f.syncLogs.forEach(l => {
      console.log(`    Log ID: ${l.id} | Records: ${l.recordsProcessed} | Status: ${l.status} | Started: ${l.startedAt?.toISOString()} | Source: ${l.source}`);
    });
  }

  // Let's check Task 3 cohort (15 funds)
  const task3Codes = [
    '122639', '118668', '118989', '119598', '119018',
    '147481', '143269', '148958', '119727', '119721',
    '118778', '118650', '118759', '119133', '141808'
  ];
  const task3Funds = funds.filter(f => task3Codes.includes(f.schemeCode));
  const task3Holdings = task3Funds.reduce((sum, f) => sum + f.holdings.length, 0);
  const task3Secs = new Set();
  task3Funds.forEach(f => f.holdings.forEach(h => task3Secs.add(h.securityId)));
  console.log(`\nTask 3 Cohort (15 funds):`);
  console.log(`  Funds: ${task3Funds.length}`);
  console.log(`  Holdings: ${task3Holdings}`);
  console.log(`  Unique securities in DB for Task 3: ${task3Secs.size}`);

  // Let's inspect ISIN types in task3Secs
  const task3SecList = await prisma.security.findMany({
    where: { id: { in: Array.from(task3Secs) } }
  });
  const validIsin = task3SecList.filter(s => /^[A-Z]{2}[A-Z0-9]{9}[0-9]$/.test(s.isin));
  const synIsin = task3SecList.filter(s => s.isin.startsWith('SYN-'));
  const nonIsin = task3SecList.filter(s => !/^[A-Z]{2}[A-Z0-9]{9}[0-9]$/.test(s.isin) && !s.isin.startsWith('SYN-'));
  console.log(`  Valid ISO 6166 ISINs: ${validIsin.length}`);
  console.log(`  SYN-* ISINs: ${synIsin.length}`);
  console.log(`  Other non-ISIN identifiers: ${nonIsin.length} ->`, nonIsin.map(s => `${s.isin} (${s.name})`));

  await prisma.$disconnect();
}

main().catch(console.error);
