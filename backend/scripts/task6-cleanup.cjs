// Task 6: Final Data Cleanup Script (PDF Requirements)
// Safely deletes verified demo schemes, demo holdings, and exclusive demo securities
// All operations run inside an atomic database transaction.

const { PrismaClient } = require('../node_modules/@prisma/client');
const prisma = new PrismaClient({
  datasources: {
    db: { url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker_v2?schema=public' }
  }
});

async function main() {
  console.log('======================================================================');
  console.log('   TASK 6: FINAL DATA CLEANUP (PDF REQUIREMENTS)                      ');
  console.log('   Database: mf_tracker_v2                                            ');
  console.log('======================================================================\n');

  // STEP 1: Pre-Execution State Capture & Validation
  console.log('[Step 1/5] Capturing Pre-Cleanup State & Validating Invariants...');

  const totalFundsBefore = await prisma.mutualFund.count();
  const totalHoldingsBefore = await prisma.fundHolding.count();
  const totalSecuritiesBefore = await prisma.security.count();
  const totalSyncLogsBefore = await prisma.batchSyncLog.count();

  console.log(`  - Total Mutual Funds in DB: ${totalFundsBefore} (Expected: 9)`);
  console.log(`  - Total Holdings in DB: ${totalHoldingsBefore} (Expected: 422 = 392 Live + 30 Demo)`);
  console.log(`  - Total Securities in DB: ${totalSecuritiesBefore} (Expected: 297)`);
  console.log(`  - Total Sync Logs in DB: ${totalSyncLogsBefore} (Expected: 26)`);

  if (totalFundsBefore !== 9 || totalHoldingsBefore !== 422) {
    throw new Error(`Pre-condition failed: Expected 9 funds and 422 holdings, found ${totalFundsBefore} funds and ${totalHoldingsBefore} holdings.`);
  }

  // STEP 2: Verify the 4 Demo Schemes
  console.log('\n[Step 2/5] Identifying the Four Demo Schemes & Their Exact Holdings...');
  const demoCodes = ['118778', '119280', '145552', '145892'];
  const demoFunds = await prisma.mutualFund.findMany({
    where: { schemeCode: { in: demoCodes } },
    include: {
      holdings: {
        include: { security: true }
      }
    }
  });

  if (demoFunds.length !== 4) {
    throw new Error(`Expected exactly 4 demo schemes, but found ${demoFunds.length}`);
  }

  const demoFundIds = demoFunds.map(f => f.id);
  let demoHoldingsTotal = 0;
  console.log('Verified Demo Schemes to be deleted:');
  for (const f of demoFunds) {
    console.log(`  - ID: ${f.id} | AMFI: ${f.schemeCode} | Name: ${f.schemeName} | Holdings: ${f.holdings.length}`);
    demoHoldingsTotal += f.holdings.length;
  }

  if (demoHoldingsTotal !== 30) {
    throw new Error(`Expected exactly 30 demo holdings across 4 demo schemes, found ${demoHoldingsTotal}`);
  }

  // STEP 3: Verify the 5 Authentic Live Schemes
  console.log('\n[Step 3/5] Verifying 5 Authentic Live Schemes (MUST BE FULLY PRESERVED)...');
  const liveCodes = ['122639', '118668', '118989', '119598', '119018'];
  const liveFunds = await prisma.mutualFund.findMany({
    where: { schemeCode: { in: liveCodes } },
    include: { _count: { select: { holdings: true } } }
  });

  if (liveFunds.length !== 5) {
    throw new Error(`Expected exactly 5 live schemes, but found ${liveFunds.length}`);
  }

  const expectedLiveCounts = {
    '122639': 102,
    '118668': 101,
    '118989': 81,
    '119598': 59,
    '119018': 49,
  };

  let liveHoldingsTotal = 0;
  for (const f of liveFunds) {
    const exp = expectedLiveCounts[f.schemeCode];
    if (f._count.holdings !== exp) {
      throw new Error(`Live scheme ${f.schemeCode} holdings count mismatch: Expected ${exp}, found ${f._count.holdings}`);
    }
    console.log(`  - ID: ${f.id} | AMFI: ${f.schemeCode} | Name: ${f.schemeName} | Preserved Holdings: ${f._count.holdings}`);
    liveHoldingsTotal += f._count.holdings;
  }
  console.log(`  ✓ Total Live Holdings: ${liveHoldingsTotal} (Expected: 392)`);

  // STEP 4: Analyze Securities for Safe Exclusive Deletion
  console.log('\n[Step 4/5] Classifying Securities (Exclusive Demo vs. Shared with Live)...');
  const allDemoHoldings = await prisma.fundHolding.findMany({
    where: { mutualFundId: { in: demoFundIds } },
    select: { securityId: true }
  });
  const demoSecIds = [...new Set(allDemoHoldings.map(h => h.securityId))];

  const liveHoldingsReferencingDemoSec = await prisma.fundHolding.findMany({
    where: {
      mutualFundId: { in: liveFunds.map(f => f.id) },
      securityId: { in: demoSecIds }
    },
    select: { securityId: true }
  });
  const sharedSecIds = new Set(liveHoldingsReferencingDemoSec.map(h => h.securityId));
  const exclusiveDemoSecIds = demoSecIds.filter(id => !sharedSecIds.has(id));

  console.log(`  - Total unique securities in demo holdings: ${demoSecIds.length}`);
  console.log(`  - Securities SHARED with live funds (PRESERVED): ${sharedSecIds.size}`);
  console.log(`  - Securities EXCLUSIVELY in demo funds (SAFE TO DELETE): ${exclusiveDemoSecIds.length}`);

  if (exclusiveDemoSecIds.length !== 14) {
    throw new Error(`Expected exactly 14 exclusive demo securities, found ${exclusiveDemoSecIds.length}`);
  }

  // STEP 5: Execute Single Atomic Transaction
  console.log('\n[Step 5/5] Executing Single Atomic Transaction for Task 6 Cleanup...');

  const result = await prisma.$transaction(async (tx) => {
    // 5.1 Delete 30 demo holdings
    console.log('  -> Deleting 30 demo holdings...');
    const deletedHoldings = await tx.fundHolding.deleteMany({
      where: { mutualFundId: { in: demoFundIds } }
    });
    if (deletedHoldings.count !== 30) {
      throw new Error(`Expected 30 holdings deleted, but deleted ${deletedHoldings.count}`);
    }

    // 5.2 Delete demo sync logs (Logs 3, 4, 5, 6)
    console.log('  -> Deleting 4 demo seed sync logs...');
    const deletedLogs = await tx.batchSyncLog.deleteMany({
      where: {
        id: { in: [3, 4, 5, 6] },
        source: 'DEMO_SEED_FIXTURES'
      }
    });
    console.log(`     Deleted ${deletedLogs.count} demo seed logs.`);

    // 5.3 Delete 4 demo mutual funds
    console.log('  -> Deleting 4 demo mutual funds...');
    const deletedFunds = await tx.mutualFund.deleteMany({
      where: { id: { in: demoFundIds } }
    });
    if (deletedFunds.count !== 4) {
      throw new Error(`Expected 4 funds deleted, but deleted ${deletedFunds.count}`);
    }

    // 5.4 Delete 14 exclusively demo securities
    console.log('  -> Deleting 14 exclusively demo securities...');
    const deletedSecurities = await tx.security.deleteMany({
      where: { id: { in: exclusiveDemoSecIds } }
    });
    if (deletedSecurities.count !== 14) {
      throw new Error(`Expected 14 securities deleted, but deleted ${deletedSecurities.count}`);
    }

    // 5.5 IN-FLIGHT INTEGRITY VALIDATION
    console.log('  -> Performing in-flight transactional integrity validation...');

    const remainingFunds = await tx.mutualFund.count();
    if (remainingFunds !== 5) {
      throw new Error(`In-flight validation failed: Expected 5 remaining funds, got ${remainingFunds}`);
    }

    const remainingHoldings = await tx.fundHolding.count();
    if (remainingHoldings !== 392) {
      throw new Error(`In-flight validation failed: Expected 392 remaining holdings, got ${remainingHoldings}`);
    }

    const remainingSecurities = await tx.security.count();
    if (remainingSecurities !== 283) {
      throw new Error(`In-flight validation failed: Expected 283 remaining securities (297 - 14), got ${remainingSecurities}`);
    }

    // Verify each live fund still has exact holdings
    for (const code of liveCodes) {
      const cnt = await tx.fundHolding.count({
        where: { mutualFund: { schemeCode: code } }
      });
      if (cnt !== expectedLiveCounts[code]) {
        throw new Error(`In-flight validation failed for scheme ${code}: Expected ${expectedLiveCounts[code]}, got ${cnt}`);
      }
    }

    // Check duplicate holdings across DB
    const duplicates = await tx.$queryRaw`
      SELECT "mutual_fund_id", "security_id", "portfolio_month", COUNT(*) as cnt
      FROM "fund_holdings"
      GROUP BY "mutual_fund_id", "security_id", "portfolio_month"
      HAVING COUNT(*) > 1;
    `;
    if (duplicates.length > 0) {
      throw new Error(`In-flight validation failed: Found ${duplicates.length} duplicate holdings!`);
    }

    return {
      deletedHoldingsCount: deletedHoldings.count,
      deletedFundsCount: deletedFunds.count,
      deletedSecuritiesCount: deletedSecurities.count,
      deletedLogsCount: deletedLogs.count,
      remainingFunds,
      remainingHoldings,
      remainingSecurities,
    };
  });

  console.log('\n======================================================================');
  console.log('   TRANSACTION COMMITTED SUCCESSFULLY!                                ');
  console.log('======================================================================');
  console.log(`  - Deleted Demo Mutual Funds: ${result.deletedFundsCount}`);
  console.log(`  - Deleted Demo Holdings: ${result.deletedHoldingsCount}`);
  console.log(`  - Deleted Exclusive Demo Securities: ${result.deletedSecuritiesCount}`);
  console.log(`  - Deleted Demo Sync Logs: ${result.deletedLogsCount}`);
  console.log(`  - Final Mutual Funds in DB: ${result.remainingFunds} (All 100% Authentic Live Schemes)`);
  console.log(`  - Final Holdings in DB: ${result.remainingHoldings} (All 100% Authentic Live Holdings)`);
  console.log(`  - Final Securities in DB: ${result.remainingSecurities}`);

  await prisma.$disconnect();
}

main().catch(async (err) => {
  console.error('\n✗ FATAL ERROR: Transaction rolled back! No records deleted.', err);
  await prisma.$disconnect();
  process.exit(1);
});
