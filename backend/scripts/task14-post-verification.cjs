const { PrismaClient } = require('../node_modules/@prisma/client');
const prisma = new PrismaClient({
  datasources: {
    db: {
      url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker_v2?schema=public'
    }
  }
});

async function main() {
  console.log('='.repeat(80));
  console.log('TASK 14 POST-IMPORT FULL INTEGRITY AUDIT');
  console.log('Database: mf_tracker_v2 | Timestamp:', new Date().toISOString());
  console.log('='.repeat(80));

  // 1. Database Master Counts
  const totalFunds = await prisma.mutualFund.count();
  const totalSecurities = await prisma.security.count();
  const totalHoldings = await prisma.fundHolding.count();
  const totalSyncLogs = await prisma.batchSyncLog.count();
  const verifiedCount = await prisma.mutualFund.count({ where: { portfolioStatus: 'PORTFOLIO_VERIFIED' } });
  const unavailableCount = await prisma.mutualFund.count({ where: { portfolioStatus: 'PORTFOLIO_UNAVAILABLE' } });

  console.log('\n--- 1. MASTER TABLE COUNTS ---');
  console.log(`  - Total Mutual Funds: ${totalFunds} (Expected: 14430)`);
  console.log(`  - Total Securities: ${totalSecurities} (Expected: 670)`);
  console.log(`  - Total Fund Holdings: ${totalHoldings} (Expected: 1510)`);
  console.log(`  - Total Sync Logs: ${totalSyncLogs} (Expected: 47)`);
  console.log(`  - Verified Live Funds: ${verifiedCount} (Expected: 20)`);
  console.log(`  - Portfolio Unavailable: ${unavailableCount} (Expected: 14410)`);

  // Invariant checks
  if (totalFunds !== 14430) throw new Error(`Invariant fail: totalFunds ${totalFunds} != 14430`);
  if (verifiedCount !== 20) throw new Error(`Invariant fail: verifiedCount ${verifiedCount} != 20`);
  if (unavailableCount !== 14410) throw new Error(`Invariant fail: unavailableCount ${unavailableCount} != 14410`);
  if (totalHoldings !== 1510) throw new Error(`Invariant fail: totalHoldings ${totalHoldings} != 1510`);
  if (totalSecurities !== 670) throw new Error(`Invariant fail: totalSecurities ${totalSecurities} != 670`);

  // 2. Inspect Batch Sync Logs (IDs 47 to 51)
  console.log('\n--- 2. TASK 14 BATCH SYNC LOGS (IDs 47-51) ---');
  const task14Logs = await prisma.batchSyncLog.findMany({
    where: { id: { gte: 47, lte: 51 } },
    include: { mutualFund: true },
    orderBy: { id: 'asc' }
  });

  task14Logs.forEach(l => {
    console.log(`  [Log ID ${l.id}] Fund: [${l.mutualFund?.schemeCode}] "${l.mutualFund?.schemeName}"`);
    console.log(`    Status: ${l.status} | SyncType: ${l.syncType} | Records: ${l.recordsProcessed}`);
    console.log(`    PortfolioMonth: ${l.portfolioMonth?.toISOString().slice(0, 10)} | ExecutionTime: ${l.executionTimeMs} ms`);
    console.log(`    Source: ${l.source}`);
  });

  // 3. Inspect All 20 Verified Schemes
  console.log('\n--- 3. ALL 20 PORTFOLIO_VERIFIED SCHEMES ---');
  const allVerified = await prisma.mutualFund.findMany({
    where: { portfolioStatus: 'PORTFOLIO_VERIFIED' },
    include: {
      amc: true,
      holdings: {
        include: { security: true }
      }
    },
    orderBy: { schemeCode: 'asc' }
  });

  console.log(`Total verified schemes returned: ${allVerified.length}`);
  let grandTotalHoldings = 0;
  let grandTotalAumInr = 0;

  console.log('\n' + '-'.repeat(125));
  console.log(
    '#'.padEnd(3) + ' | ' +
    'Code'.padEnd(8) + ' | ' +
    'Scheme Name'.padEnd(38) + ' | ' +
    'AMC'.padEnd(20) + ' | ' +
    'ISIN'.padEnd(14) + ' | ' +
    'Holdings'.padStart(8) + ' | ' +
    'Sum %'.padStart(10) + ' | ' +
    'AUM (Cr)'.padStart(12)
  );
  console.log('-'.repeat(125));

  allVerified.forEach((f, idx) => {
    const sumPct = f.holdings.reduce((sum, h) => sum + Number(h.percentageOfNav), 0);
    const sumMVal = f.holdings.reduce((sum, h) => sum + Number(h.marketValueInInr), 0);
    grandTotalHoldings += f.holdings.length;
    grandTotalAumInr += sumMVal;

    console.log(
      String(idx + 1).padEnd(3) + ' | ' +
      f.schemeCode.padEnd(8) + ' | ' +
      f.schemeName.slice(0, 38).padEnd(38) + ' | ' +
      f.amc.name.slice(0, 20).padEnd(20) + ' | ' +
      f.isin.padEnd(14) + ' | ' +
      String(f.holdings.length).padStart(8) + ' | ' +
      (sumPct.toFixed(3) + '%').padStart(10) + ' | ' +
      ('₹' + (sumMVal / 1e7).toFixed(2)).padStart(12)
    );
  });
  console.log('-'.repeat(125));
  console.log(`TOTALS: Holdings: ${grandTotalHoldings} | Aggregate AUM: ₹${(grandTotalAumInr / 1e7).toFixed(2)} Cr\n`);

  // 4. Duplicate Check
  console.log('--- 4. DUPLICATE HOLDING TUPLES CHECK ---');
  const duplicateTuples = await prisma.$queryRaw`
    SELECT "mutual_fund_id", "security_id", "portfolio_month", COUNT(*) as cnt
    FROM fund_holdings
    GROUP BY "mutual_fund_id", "security_id", "portfolio_month"
    HAVING COUNT(*) > 1;
  `;
  console.log(`Duplicate tuples found: ${duplicateTuples.length}`);
  if (duplicateTuples.length > 0) throw new Error('DUPLICATE TUPLES DETECTED!');

  // 5. Unique ISINs within each fund
  for (const f of allVerified) {
    const isinList = f.holdings.map(h => h.security.isin);
    const isinSet = new Set(isinList);
    if (isinList.length !== isinSet.size) {
      throw new Error(`Duplicate ISINs in scheme ${f.schemeCode}!`);
    }
  }
  console.log('✓ All 20 schemes have 100% unique ISINs within each portfolio.');

  console.log('\n======================================================');
  console.log('TASK 14 POST-IMPORT AUDIT: ALL TESTS PASSED (100% INTEGRITY)');
  console.log('======================================================');
}

main().catch(err => {
  console.error(err);
  process.exit(1);
}).finally(() => prisma.$disconnect());
