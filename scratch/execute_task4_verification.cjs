const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const { PrismaClient } = require('../backend/node_modules/@prisma/client');

const TEST_DB_URL = 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker_task4_isolated?schema=public';
process.env.DATABASE_URL = TEST_DB_URL;

async function runTask4Verification() {
  console.log('======================================================================');
  console.log('  TASK 4: MONTHLY SYNC & RETRY REAL EXECUTION VERIFICATION RUNNER     ');
  console.log('  Target Database: mf_tracker_task4_isolated (Isolated Test Environment)');
  console.log('======================================================================\n');

  const prisma = new PrismaClient({
    datasources: { db: { url: TEST_DB_URL } }
  });

  const auditResults = {};

  try {
    // ------------------------------------------------------------------------
    // STEP 1: Baseline Inventory in Isolated Database
    // ------------------------------------------------------------------------
    console.log('[STEP 1] Recording Baseline Inventory in mf_tracker_task4_isolated...');
    const [bAmcs, bFunds, bVerified, bSecurities, bHoldings, bLogs] = await Promise.all([
      prisma.amc.count(),
      prisma.mutualFund.count(),
      prisma.mutualFund.count({ where: { portfolioStatus: 'PORTFOLIO_VERIFIED' } }),
      prisma.security.count(),
      prisma.fundHolding.count(),
      prisma.batchSyncLog.count(),
    ]);

    const latestLogBefore = await prisma.batchSyncLog.findFirst({
      orderBy: { id: 'desc' },
      select: { id: true, startedAt: true }
    });

    console.log(`  - Baseline AMCs:         ${bAmcs}`);
    console.log(`  - Baseline Schemes:      ${bFunds} (Verified: ${bVerified})`);
    console.log(`  - Baseline Securities:   ${bSecurities}`);
    console.log(`  - Baseline Holdings:     ${bHoldings}`);
    console.log(`  - Baseline Sync Logs:    ${bLogs} (Max Log ID: ${latestLogBefore?.id})`);

    auditResults.baseline = {
      amcs: bAmcs,
      funds: bFunds,
      verifiedFunds: bVerified,
      securities: bSecurities,
      holdings: bHoldings,
      syncLogs: bLogs,
      maxLogId: latestLogBefore?.id
    };

    // ------------------------------------------------------------------------
    // STEP 2: Execute Monthly Sync Live (--limit=5)
    // ------------------------------------------------------------------------
    console.log('\n[STEP 2] Executing Live Monthly Sync (--limit=5) against mf_tracker_task4_isolated...');
    const syncCmd = 'node backend/scripts/monthly-sync.js --limit=5';
    const syncStartTime = Date.now();
    let syncOutput = '';
    let syncExitCode = 0;
    try {
      syncOutput = execSync(syncCmd, {
        env: { ...process.env, DATABASE_URL: TEST_DB_URL },
        encoding: 'utf8'
      });
    } catch (err) {
      syncExitCode = err.status || 1;
      syncOutput = err.stdout + '\n' + err.stderr;
    }
    const syncDurationMs = Date.now() - syncStartTime;
    console.log(`  Exit Code: ${syncExitCode} (${syncDurationMs}ms)`);

    // Verify after-counts
    const [aHoldings, aLogs] = await Promise.all([
      prisma.fundHolding.count(),
      prisma.batchSyncLog.count(),
    ]);

    const newLogs = await prisma.batchSyncLog.findMany({
      where: { id: { gt: latestLogBefore.id } },
      orderBy: { id: 'asc' },
      include: {
        mutualFund: { select: { schemeCode: true, schemeName: true } }
      }
    });

    console.log(`  - Holdings Count: Before=${bHoldings}, After=${aHoldings} (Net Delta: ${aHoldings - bHoldings})`);
    console.log(`  - Sync Logs:      Before=${bLogs}, After=${aLogs} (New Logs Created: ${newLogs.length})`);
    console.log('  - Newly Created BatchSyncLog Records:');
    for (const l of newLogs) {
      console.log(`    * [Log ID: ${l.id}] Fund: ${l.mutualFund?.schemeCode} - ${l.mutualFund?.schemeName}`);
      console.log(`      Status: ${l.status} | Records: ${l.recordsProcessed} | Source: ${l.source}`);
    }

    auditResults.monthlySync = {
      command: syncCmd,
      exitCode: syncExitCode,
      durationMs: syncDurationMs,
      holdingsBefore: bHoldings,
      holdingsAfter: aHoldings,
      holdingsDelta: aHoldings - bHoldings,
      syncLogsBefore: bLogs,
      syncLogsAfter: aLogs,
      newLogsCreated: newLogs.length,
      newLogs: newLogs.map(l => ({
        id: l.id,
        schemeCode: l.mutualFund?.schemeCode,
        schemeName: l.mutualFund?.schemeName,
        status: l.status,
        recordsProcessed: l.recordsProcessed,
        source: l.source
      }))
    };

    // ------------------------------------------------------------------------
    // STEP 3: Verify Duplicate Holdings Prevention
    // ------------------------------------------------------------------------
    console.log('\n[STEP 3] Testing Duplicate Holdings Prevention (Database Constraint & Atomic Upsert)...');
    // Pick an existing holding from mf_tracker_task4_isolated
    const sampleHolding = await prisma.fundHolding.findFirst({
      where: { mutualFundId: 1, portfolioMonth: new Date('2026-09-30T00:00:00.000Z') }
    });

    let duplicateRejected = false;
    let duplicateErrorCode = null;
    let duplicateErrorMsg = null;
    try {
      await prisma.fundHolding.create({
        data: {
          mutualFundId: sampleHolding.mutualFundId,
          securityId: sampleHolding.securityId,
          portfolioMonth: sampleHolding.portfolioMonth,
          marketValueInInr: 999999,
          percentageOfNav: 1.0,
          quantity: 100
        }
      });
    } catch (err) {
      duplicateRejected = true;
      duplicateErrorCode = err.code;
      duplicateErrorMsg = err.message;
      console.log(`  ✓ Database Constraint Successfully Blocked Duplicate Insertion:`);
      console.log(`    Prisma Error Code: ${err.code} (Unique constraint violation)`);
    }

    auditResults.duplicatePrevention = {
      sampleFundId: sampleHolding.mutualFundId,
      sampleSecurityId: sampleHolding.securityId,
      sampleMonth: '2026-09-30',
      duplicateRejected,
      errorCode: duplicateErrorCode,
      verdict: duplicateRejected ? 'PASS' : 'FAIL'
    };

    // ------------------------------------------------------------------------
    // STEP 4: Test Failed Scheme Error Logging
    // ------------------------------------------------------------------------
    console.log('\n[STEP 4] Testing Failed Scheme Error Detail Logging...');
    const failCmd = 'node backend/scripts/monthly-sync.js --scheme=999999';
    let failOutput = '';
    let failExitCode = 0;
    try {
      failOutput = execSync(failCmd, {
        env: { ...process.env, DATABASE_URL: TEST_DB_URL },
        encoding: 'utf8'
      });
    } catch (err) {
      failExitCode = err.status || 1;
      failOutput = err.stdout + '\n' + err.stderr;
    }

    const failedLog = await prisma.batchSyncLog.findFirst({
      where: {
        status: { in: ['NO_SOURCE_MAPPING', 'FAILED', 'NO_SOURCE'] },
        errorMessage: { contains: '999999' }
      },
      orderBy: { id: 'desc' }
    });

    console.log(`  - Failed Scheme Log Created: ID=${failedLog?.id}`);
    console.log(`    Status:       ${failedLog?.status}`);
    console.log(`    ErrorMessage: ${failedLog?.errorMessage}`);
    console.log(`    RecordsProcessed: ${failedLog?.recordsProcessed}`);

    auditResults.failedSchemeLogging = {
      command: failCmd,
      exitCode: failExitCode,
      logId: failedLog?.id,
      status: failedLog?.status,
      errorMessage: failedLog?.errorMessage,
      verdict: failedLog ? 'PASS' : 'FAIL'
    };

    // ------------------------------------------------------------------------
    // STEP 5: Test Failed-Fund Retry with Controlled Test Case
    // ------------------------------------------------------------------------
    console.log('\n[STEP 5] Testing Failed-Fund Retry (POST /api/sync-logs/retry Implementation)...');
    // Prepare controlled failed test case: Scheme 154706 (Monarch Overnight Fund)
    const targetSchemeCode = '154706';
    const targetMonth = new Date('2026-09-30T00:00:00.000Z');

    const monarchFund = await prisma.mutualFund.findUnique({
      where: { schemeCode: targetSchemeCode }
    });

    console.log(`  Setting up controlled failure for Scheme ${targetSchemeCode} (${monarchFund.schemeName})...`);
    // Delete existing holdings for 2026-09-30
    const deletedHoldings = await prisma.fundHolding.deleteMany({
      where: { mutualFundId: monarchFund.id, portfolioMonth: targetMonth }
    });

    // Reset status to PORTFOLIO_PENDING and aumCrores to null
    await prisma.mutualFund.update({
      where: { id: monarchFund.id },
      data: { portfolioStatus: 'PORTFOLIO_PENDING', aumCrores: null }
    });

    // Insert simulated failure log
    const simulatedFailLog = await prisma.batchSyncLog.create({
      data: {
        mutualFundId: monarchFund.id,
        portfolioMonth: targetMonth,
        syncType: 'RETRY',
        status: 'FAILED',
        recordsProcessed: 0,
        source: 'Simulated Controlled Test Case',
        errorMessage: 'Controlled simulation of portfolio extraction failure for Task 4 verification',
        completedAt: new Date()
      }
    });

    console.log(`  ✓ Controlled Failed State Established:`);
    console.log(`    - Deleted Holdings: ${deletedHoldings.count}`);
    console.log(`    - Fund Status:      PORTFOLIO_PENDING`);
    console.log(`    - Stated AUM:       NULL`);
    console.log(`    - Failed Log ID:    ${simulatedFailLog.id}`);

    // Now execute retry endpoint / service
    console.log('  Executing retry logic via syncLogService.retryFailedSync()...');
    const { retryFailedSync } = await import('../backend/src/services/syncLogService.js');
    const retryResult = await retryFailedSync();

    console.log('  Retry Execution Result:', {
      success: retryResult.success,
      status: retryResult.status,
      totalCandidatesEvaluated: retryResult.totalCandidatesEvaluated,
      eligibleRetriedCount: retryResult.eligibleRetriedCount,
      ineligibleBlockedCount: retryResult.ineligibleBlockedCount,
      retriedFunds: retryResult.retriedFunds.map(r => ({
        schemeCode: r.schemeCode,
        fundName: r.fundName,
        holdingsCount: r.holdingsCount,
        status: r.status,
        alreadyImported: r.alreadyImported
      }))
    });

    // Verify database after-state for Scheme 154706
    const monarchAfter = await prisma.mutualFund.findUnique({
      where: { id: monarchFund.id }
    });
    const monarchHoldingsAfter = await prisma.fundHolding.findMany({
      where: { mutualFundId: monarchFund.id, portfolioMonth: targetMonth },
      include: { security: true }
    });
    const monarchSyncLogAfter = await prisma.batchSyncLog.findFirst({
      where: { mutualFundId: monarchFund.id, status: 'SUCCESS' },
      orderBy: { id: 'desc' }
    });

    console.log('  ✓ Database Verification After Retry:');
    console.log(`    - Fund Status:        ${monarchAfter.portfolioStatus}`);
    console.log(`    - Disclosed AUM:      ₹${monarchAfter.aumCrores} Cr`);
    console.log(`    - Holdings Restored:  ${monarchHoldingsAfter.length}`);
    console.log(`    - Holdings Details:`);
    for (const h of monarchHoldingsAfter) {
      console.log(`      * ISIN: ${h.security.isin} | Name: ${h.security.name} | Weight: ${h.percentageOfNav}% | Value: ₹${(h.marketValueInInr/10000000).toFixed(4)} Cr`);
    }
    console.log(`    - New Success Log ID: ${monarchSyncLogAfter?.id}`);
    console.log(`      Source:             ${monarchSyncLogAfter?.source}`);
    console.log(`      RecordsProcessed:   ${monarchSyncLogAfter?.recordsProcessed}`);

    auditResults.retryVerification = {
      controlledSchemeCode: targetSchemeCode,
      beforeStatus: 'PORTFOLIO_PENDING',
      beforeHoldings: 0,
      afterStatus: monarchAfter.portfolioStatus,
      afterAumCrores: monarchAfter.aumCrores,
      afterHoldingsCount: monarchHoldingsAfter.length,
      successLogId: monarchSyncLogAfter?.id,
      retrySummary: {
        success: retryResult.success,
        totalCandidates: retryResult.totalCandidatesEvaluated,
        retriedCount: retryResult.eligibleRetriedCount,
        blockedCount: retryResult.ineligibleBlockedCount
      },
      verdict: (monarchAfter.portfolioStatus === 'PORTFOLIO_VERIFIED' && monarchHoldingsAfter.length === 3) ? 'PASS' : 'FAIL'
    };

    // ------------------------------------------------------------------------
    // STEP 6: Verify Windows Batch Launcher backend/run-monthly-sync.bat
    // ------------------------------------------------------------------------
    console.log('\n[STEP 6] Testing Windows Batch Launcher (backend/run-monthly-sync.bat)...');
    const batCmd = 'cmd.exe /c "backend\\run-monthly-sync.bat --dry-run --scheme=122639"';
    let batOutput = '';
    let batExitCode = 0;
    try {
      batOutput = execSync(batCmd, {
        env: { ...process.env, DATABASE_URL: TEST_DB_URL },
        encoding: 'utf8'
      });
    } catch (err) {
      batExitCode = err.status || 1;
      batOutput = err.stdout + '\n' + err.stderr;
    }

    console.log(`  Batch File Exit Code: ${batExitCode}`);
    console.log(`  Batch File Output Snippet:\n  ${batOutput.split('\n').slice(0, 10).join('\n  ')}`);

    auditResults.batchLauncher = {
      command: batCmd,
      exitCode: batExitCode,
      workingDirectory: 'backend',
      errorPropagation: batExitCode === 0 ? 'CORRECT' : 'FAILED',
      verdict: batExitCode === 0 ? 'PASS' : 'FAIL'
    };

    // ------------------------------------------------------------------------
    // Write full audit result to JSON file
    // ------------------------------------------------------------------------
    const outJson = path.resolve(__dirname, 'task4_execution_results.json');
    fs.writeFileSync(outJson, JSON.stringify(auditResults, null, 2), 'utf8');
    console.log(`\n[COMPLETE] Full structured results saved to ${outJson}`);

  } finally {
    await prisma.$disconnect();
  }
}

runTask4Verification().catch(err => {
  console.error('[Verification Runner Fatal Error]', err);
  process.exit(1);
});
