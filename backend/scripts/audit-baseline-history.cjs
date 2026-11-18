const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient({
  datasources: {
    db: {
      url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker_v2?schema=public'
    }
  }
});

async function main() {
  console.log('=== STRICT READ-ONLY DATABASE AUDIT FOR TASK 4 RECONCILIATION ===\n');

  // 1. Task 3 15-fund cohort
  const task3Codes = [
    '122639', '118668', '118989', '119598', '119018',
    '147481', '143269', '148958', '119727', '119721',
    '118778', '118650', '118759', '119133', '141808'
  ];

  const task3Funds = await prisma.mutualFund.findMany({
    where: { schemeCode: { in: task3Codes } },
    include: {
      holdings: { include: { security: true } }
    }
  });

  const task3HoldingsCount = task3Funds.reduce((sum, f) => sum + f.holdings.length, 0);
  const task3SecMap = new Map();
  for (const f of task3Funds) {
    for (const h of f.holdings) {
      if (h.security) task3SecMap.set(h.security.id, h.security);
    }
  }
  console.log(`[Task 3 15-Fund Cohort]:`);
  console.log(`  Funds: ${task3Funds.length}`);
  console.log(`  Holdings: ${task3HoldingsCount}`);
  console.log(`  Unique Securities: ${task3SecMap.size}`);

  // 2. All 57 currently verified funds
  const allVerifiedFunds = await prisma.mutualFund.findMany({
    where: { portfolioStatus: 'PORTFOLIO_VERIFIED' },
    include: {
      holdings: { include: { security: true } },
      amc: true
    },
    orderBy: { id: 'asc' }
  });

  console.log(`\n[Current Database State (57 Verified Funds)]:`);
  console.log(`  Funds: ${allVerifiedFunds.length}`);
  const totalHoldings = allVerifiedFunds.reduce((sum, f) => sum + f.holdings.length, 0);
  console.log(`  Total Holdings in DB: ${totalHoldings}`);

  const totalMasterSecurities = await prisma.security.count();
  console.log(`  Total Master Securities in securities table: ${totalMasterSecurities}`);

  const distinctSecInHoldings = await prisma.fundHolding.groupBy({
    by: ['securityId']
  });
  console.log(`  Distinct Securities referenced in fund_holdings: ${distinctSecInHoldings.length}`);

  // 3. Inspect batch sync logs to see the historical progression of imports
  const logs = await prisma.batchSyncLog.findMany({
    orderBy: { startedAt: 'asc' },
    include: { mutualFund: true }
  });
  console.log(`\n[Batch Sync Logs History (${logs.length} logs)]:`);
  for (const l of logs) {
    console.log(`  ID: ${l.id} | Fund: [${l.mutualFund?.schemeCode}] ${l.mutualFund?.schemeName?.slice(0, 30)} | Records: ${l.recordsProcessed} | Status: ${l.status} | Started: ${l.startedAt?.toISOString()} | Source: ${l.source}`);
  }

  // Print all 57 verified funds sorted by id, with their code, name, amc, and holdings count
  console.log(`\nAll 57 Verified Funds Breakdown:`);
  console.table(allVerifiedFunds.map(f => ({
    id: f.id,
    code: f.schemeCode,
    name: f.schemeName.slice(0, 32),
    amc: f.amc?.code,
    holdings: f.holdings.length,
    aum: f.aumCrores ? `${Number(f.aumCrores).toFixed(2)} Cr` : 'NULL',
    updatedAt: f.updatedAt?.toISOString()
  })));

  await prisma.$disconnect();
}

main().catch(console.error);
