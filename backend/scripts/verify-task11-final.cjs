const { PrismaClient } = require('../node_modules/@prisma/client');
const prisma = new PrismaClient({
  datasources: { db: { url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker_v2?schema=public' } }
});

async function main() {
  console.log('='.repeat(75));
  console.log('TASK 11 FINAL VERIFICATION AUDIT');
  console.log('='.repeat(75));

  // 1. Check Global Counts
  const totalFunds = await prisma.mutualFund.count();
  const totalSecurities = await prisma.security.count();
  const totalHoldings = await prisma.fundHolding.count();
  const totalSyncLogs = await prisma.batchSyncLog.count();
  const verifiedCount = await prisma.mutualFund.count({ where: { portfolioStatus: 'PORTFOLIO_VERIFIED' } });
  const unavailableCount = await prisma.mutualFund.count({ where: { portfolioStatus: 'PORTFOLIO_UNAVAILABLE' } });

  console.log('\n[1] Global Database Counts:');
  console.log(`  - Total Mutual Funds: ${totalFunds} (Expected: 14430)`);
  console.log(`  - Total Securities: ${totalSecurities} (Expected: 640)`);
  console.log(`  - Total Holdings: ${totalHoldings} (Expected: 1210)`);
  console.log(`  - Total Batch Sync Logs: ${totalSyncLogs} (Expected: 41)`);
  console.log(`  - Verified Live Schemes: ${verifiedCount} (Expected: 15)`);
  console.log(`  - Portfolio Unavailable Schemes: ${unavailableCount} (Expected: 14415)`);

  if (totalFunds !== 14430 || totalHoldings !== 1210 || verifiedCount !== 15 || unavailableCount !== 14415) {
    throw new Error('Global count invariants violated!');
  }

  // 2. Check 15 Verified Schemes
  console.log('\n[2] Checking All 15 Verified Live Schemes:');
  const all15Codes = [
    // Original 5
    '122639', '118668', '118989', '119598', '119018',
    // Task 9
    '143269', '147481', '148958', '119727', '119721',
    // Task 11
    '153738', '118778', '118632', '118650', '118589'
  ];

  const expectedCounts = {
    '122639': 102,
    '118668': 101,
    '118989': 81,
    '119598': 59,
    '119018': 49,
    '143269': 44,
    '147481': 50,
    '148958': 80,
    '119727': 31,
    '119721': 90,
    '153738': 33,
    '118778': 259,
    '118632': 72,
    '118650': 123,
    '118589': 36
  };

  const funds = await prisma.mutualFund.findMany({
    where: { schemeCode: { in: all15Codes } },
    include: {
      amc: true,
      holdings: {
        include: { security: true }
      }
    },
    orderBy: { schemeCode: 'asc' }
  });

  let grandTotalHoldings = 0;
  for (const f of funds) {
    const expCount = expectedCounts[f.schemeCode];
    const holdings = f.holdings;
    grandTotalHoldings += holdings.length;

    // Sum pct and mval
    let sumPct = 0;
    let sumMval = 0;
    const isinSet = new Set();
    let hasDuplicate = false;
    const assetBreakdown = {};

    for (const h of holdings) {
      const p = parseFloat(h.percentageOfNav) || 0;
      const m = parseFloat(h.marketValueInInr) || 0;
      sumPct += p;
      sumMval += m;

      if (isinSet.has(h.security.isin)) {
        hasDuplicate = true;
      }
      isinSet.add(h.security.isin);

      const type = h.security.assetType;
      assetBreakdown[type] = (assetBreakdown[type] || 0) + 1;
    }

    console.log(`  ✓ [${f.schemeCode}] "${f.schemeName}" (AMC: ${f.amc.name})`);
    console.log(`      ISIN: ${f.isin} | Status: ${f.portfolioStatus} | Holdings: ${holdings.length} (Exp: ${expCount})`);
    console.log(`      DB Sum Pct: ${sumPct.toFixed(4)}% | DB Total MVal: ₹${(sumMval / 10000000).toFixed(2)} Cr (AUM: ₹${f.aumCrores} Cr)`);
    console.log(`      Asset Types: ${JSON.stringify(assetBreakdown)} | Duplicate ISINs: ${hasDuplicate ? 'YES' : 'NO'}`);

    if (holdings.length !== expCount) {
      throw new Error(`Holding count mismatch for ${f.schemeCode}: ${holdings.length} != ${expCount}`);
    }
    if (hasDuplicate) {
      throw new Error(`Duplicate security ISIN found in holdings of scheme ${f.schemeCode}`);
    }
  }

  console.log(`\nGrand Total Holdings across 15 Verified Schemes: ${grandTotalHoldings} (Expected: 1210)`);

  // 3. Check for any demo securities or holdings
  console.log('\n[3] Auditing Database for Demo / Placeholder Data:');
  const demoSecurities = await prisma.security.findMany({
    where: {
      OR: [
        { isin: { contains: 'DEMO' } },
        { name: { contains: 'Demo' } },
        { name: { contains: 'Sample' } }
      ]
    }
  });
  console.log(`  Demo securities found: ${demoSecurities.length} (Expected: 0)`);
  if (demoSecurities.length > 0) {
    throw new Error('FATAL: Demo securities found in database!');
  }

  // 4. Check BatchSyncLogs for Task 11 (IDs 41-45)
  console.log('\n[4] Inspecting Latest BatchSyncLogs:');
  const latestLogs = await prisma.batchSyncLog.findMany({
    orderBy: { id: 'desc' },
    take: 6,
    include: { mutualFund: true }
  });

  for (const l of latestLogs) {
    console.log(`  - Log ID: ${l.id} | Scheme: [${l.mutualFund?.schemeCode}] ${l.mutualFund?.schemeName} | Processed: ${l.recordsProcessed} | Status: ${l.status}`);
  }
}

main()
  .catch(err => {
    console.error('Final verification failed:', err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
