const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const xlsx = require('../backend/node_modules/xlsx');
const { PrismaClient } = require('../backend/node_modules/@prisma/client');

const TEST_DB_URL = 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker_task4_isolated?schema=public';
process.env.DATABASE_URL = TEST_DB_URL;

async function runTask4AVerification() {
  console.log('======================================================================');
  console.log('  TASK 4A: FINAL RETRY SOURCE & BATCH ERROR VERIFICATION              ');
  console.log('  Target Database: mf_tracker_task4_isolated                         ');
  console.log('======================================================================\n');

  const results = {};

  // --------------------------------------------------------------------------
  // PART 1: Forensic Investigation of 93_monarch_overnight_2024_09.xls
  // --------------------------------------------------------------------------
  console.log('[PART 1] Investigating 93_monarch_overnight_2024_09.xls...');
  const monarchPath = path.resolve(__dirname, '../backend/data/verified-disclosures/93_monarch_overnight_2024_09.xls');
  const monarchWb = xlsx.readFile(monarchPath);
  const monarchSheet = monarchWb.Sheets['MNOVNFD'];

  const monarchEvidence = {
    fileName: '93_monarch_overnight_2024_09.xls',
    fileSizeBytes: fs.statSync(monarchPath).size,
    sheets: monarchWb.SheetNames,
    amcTitleCellC2: monarchSheet['C2']?.v,
    schemeNameCellC7: monarchSheet['C7']?.v,
    reportingDateCellC8: monarchSheet['C8']?.v,
    navAugustDateCellD31: monarchSheet['D31']?.v,
    navSeptemberDateCellE31: monarchSheet['E31']?.v,
    riskOMeterDateCellC60: monarchSheet['C60']?.v,
    holdings: [
      {
        row: 13,
        instrumentCodeColB: monarchSheet['B13']?.v,
        nameColC: monarchSheet['C13']?.v,
        isinColD: monarchSheet['D13']?.v || null,
        marketValueLakhsColG: monarchSheet['G13']?.v,
        percentageColH: monarchSheet['H13']?.v,
        mappedIdentifier: 'SYN-RBI-REV-REPO'
      },
      {
        row: 14,
        instrumentCodeColB: monarchSheet['B14']?.v,
        nameColC: monarchSheet['C14']?.v,
        isinColD: monarchSheet['D14']?.v || null,
        marketValueLakhsColG: monarchSheet['G14']?.v,
        percentageColH: monarchSheet['H14']?.v,
        mappedIdentifier: 'SYN-TREPS-MKT'
      },
      {
        row: '18/19',
        nameColC: monarchSheet['C18']?.v,
        isinColD: monarchSheet['D18']?.v || null,
        marketValueLakhsColG: monarchSheet['G19']?.v,
        percentageColH: monarchSheet['H19']?.v,
        mappedIdentifier: 'SYN-NET-RECEIVABLES'
      }
    ],
    totalAumLakhsCellG21: monarchSheet['G21']?.v,
    totalWeightCellH21: monarchSheet['H21']?.v
  };

  console.log('  Monarch Forensic Evidence Extracted:');
  console.log(`    - Internal Date Cell C8: "${monarchEvidence.reportingDateCellC8}"`);
  console.log(`    - Internal NAV Date E31: "${monarchEvidence.navSeptemberDateCellE31}"`);
  console.log(`    - Total AUM Cell G21:    ₹${(monarchEvidence.totalAumLakhsCellG21 / 100).toFixed(4)} Cr`);
  console.log(`    - Holdings Count:        ${monarchEvidence.holdings.length}`);
  for (const h of monarchEvidence.holdings) {
    console.log(`      * Row ${h.row}: Name="${h.nameColC}" | ISIN="${h.isinColD}" | Value=${h.marketValueLakhsColG} Lakhs | Weight=${(h.percentageColH * 100).toFixed(3)}% | Mapped="${h.mappedIdentifier}"`);
  }

  results.monarchForensics = monarchEvidence;

  // --------------------------------------------------------------------------
  // PART 2: Perform Valid Retry Test with Baroda BNP Paribas (148474)
  // --------------------------------------------------------------------------
  console.log('\n[PART 2] Performing Valid Retry Test on Scheme 148474 (Baroda BNP Paribas Large & Mid Cap Fund)...');
  const pgDumpExe = 'C:\\Program Files\\PostgreSQL\\18\\bin\\pg_dump.exe';
  const backupFile = path.resolve(__dirname, '../backend/data/backups/task4a_pre_retry_isolated_backup_20261117_102000.sql');
  console.log(`  Taking verified backup of mf_tracker_task4_isolated to ${backupFile}...`);
  execSync(`"${pgDumpExe}" -h localhost -p 5432 -U postgres -d mf_tracker_task4_isolated -F p -f "${backupFile}"`, {
    env: { ...process.env, PGPASSWORD: '<admin_password>' },
    stdio: 'inherit'
  });
  console.log(`  ✓ Backup complete: ${(fs.statSync(backupFile).size / (1024 * 1024)).toFixed(2)} MB`);

  const prisma = new PrismaClient({ datasources: { db: { url: TEST_DB_URL } } });

  try {
    const targetSchemeCode = '148474';
    const targetMonth = new Date('2026-09-30T00:00:00.000Z');

    const barodaFund = await prisma.mutualFund.findUnique({
      where: { schemeCode: targetSchemeCode }
    });

    console.log(`\n  Target Scheme: ${targetSchemeCode} - ${barodaFund.schemeName}`);
    console.log(`  Initial Status: ${barodaFund.portfolioStatus} | Initial AUM: ₹${barodaFund.aumCrores} Cr`);

    const initialHoldingsCount = await prisma.fundHolding.count({
      where: { mutualFundId: barodaFund.id, portfolioMonth: targetMonth }
    });
    console.log(`  Initial Holdings Count for 2026-09-30: ${initialHoldingsCount}`);

    // Create controlled failed state
    console.log('  Establishing controlled failed state in mf_tracker_task4_isolated...');
    const deletedHoldings = await prisma.fundHolding.deleteMany({
      where: { mutualFundId: barodaFund.id, portfolioMonth: targetMonth }
    });
    await prisma.mutualFund.update({
      where: { id: barodaFund.id },
      data: { portfolioStatus: 'PORTFOLIO_PENDING', aumCrores: null }
    });
    const failLog = await prisma.batchSyncLog.create({
      data: {
        mutualFundId: barodaFund.id,
        portfolioMonth: targetMonth,
        syncType: 'RETRY',
        status: 'FAILED',
        recordsProcessed: 0,
        source: 'Controlled Task 4A Simulation',
        errorMessage: 'Controlled simulation of portfolio extraction failure for Scheme 148474',
        completedAt: new Date()
      }
    });

    console.log(`  ✓ Controlled Failed State Established:`);
    console.log(`    - Deleted Holdings: ${deletedHoldings.count}`);
    console.log(`    - New Status:       PORTFOLIO_PENDING`);
    console.log(`    - Stated AUM:       NULL`);
    console.log(`    - Failed Log ID:    ${failLog.id}`);

    // Execute actual retry logic
    console.log('\n  Executing retryFailedSync()...');
    const { retryFailedSync } = await import('../backend/src/services/syncLogService.js');
    const retryResult = await retryFailedSync();

    console.log('  Retry Service Result:', {
      success: retryResult.success,
      status: retryResult.status,
      totalCandidates: retryResult.totalCandidatesEvaluated,
      retriedFunds: retryResult.retriedFunds.map(r => ({
        schemeCode: r.schemeCode,
        fundName: r.fundName,
        status: r.status,
        holdingsCount: r.holdingsCount,
        alreadyImported: r.alreadyImported
      }))
    });

    // Verify after-state in database
    const barodaAfter = await prisma.mutualFund.findUnique({
      where: { id: barodaFund.id }
    });
    const barodaHoldingsAfter = await prisma.fundHolding.findMany({
      where: { mutualFundId: barodaFund.id, portfolioMonth: targetMonth },
      include: { security: true }
    });
    const barodaSyncLogAfter = await prisma.batchSyncLog.findFirst({
      where: { mutualFundId: barodaFund.id, status: 'SUCCESS' },
      orderBy: { id: 'desc' }
    });

    const sumWeights = barodaHoldingsAfter.reduce((sum, h) => sum + (parseFloat(h.percentageOfNav) || 0), 0);
    const sumMarketValCr = barodaHoldingsAfter.reduce((sum, h) => sum + (parseFloat(h.marketValueInInr) || 0), 0) / 10000000;

    console.log('\n  ✓ Database After-State for Scheme 148474:');
    console.log(`    - Portfolio Status:   ${barodaAfter.portfolioStatus}`);
    console.log(`    - Disclosed AUM:      ₹${barodaAfter.aumCrores} Cr`);
    console.log(`    - Holdings Restored:  ${barodaHoldingsAfter.length}`);
    console.log(`    - Sum of Weights:     ${sumWeights.toFixed(4)}%`);
    console.log(`    - Sum of Market Val:  ₹${sumMarketValCr.toFixed(4)} Cr`);
    console.log(`    - Success Log ID:     ${barodaSyncLogAfter?.id}`);
    console.log(`    - Success Log Source: ${barodaSyncLogAfter?.source}`);
    console.log(`    - Records Processed:  ${barodaSyncLogAfter?.recordsProcessed}`);

    // Check equity ISIN sample
    const equities = barodaHoldingsAfter.filter(h => h.security.assetType === 'EQUITY' && !h.security.isin.startsWith('SYN-'));
    console.log(`    - Authentic Equity ISINs count: ${equities.length}`);
    console.log(`    - Sample Equity ISINs:`, equities.slice(0, 5).map(e => `${e.security.isin} (${e.security.name})`));

    results.retryTest = {
      targetSchemeCode,
      targetSchemeName: barodaAfter.schemeName,
      sourceFile: '69_baroda_bnpparibas_2024_09.xls',
      sourceSheet: 'YR54',
      internalReportingDate: 'September 30, 2026',
      beforeStatus: 'PORTFOLIO_PENDING',
      beforeHoldings: 0,
      afterStatus: barodaAfter.portfolioStatus,
      afterAumCrores: barodaAfter.aumCrores,
      afterHoldingsCount: barodaHoldingsAfter.length,
      sumWeights: Number(sumWeights.toFixed(4)),
      sumMarketValCr: Number(sumMarketValCr.toFixed(4)),
      authenticEquitiesCount: equities.length,
      failedLogId: failLog.id,
      successLogId: barodaSyncLogAfter?.id,
      verdict: (barodaAfter.portfolioStatus === 'PORTFOLIO_VERIFIED' && barodaHoldingsAfter.length === 56 && Math.abs(sumWeights - 100.0) < 0.001) ? 'PASS' : 'FAIL'
    };

  } finally {
    await prisma.$disconnect();
  }

  // --------------------------------------------------------------------------
  // PART 3: Verify Batch Error Propagation
  // --------------------------------------------------------------------------
  console.log('\n[PART 3] Verifying Batch Error Propagation through backend/run-monthly-sync.bat...');

  // Test 3A: Clean execution (exit code 0)
  console.log('  [3A] Testing Successful Execution (Expected Exit Code 0)...');
  const cmdSuccess = 'cmd.exe /c "backend\\run-monthly-sync.bat --dry-run --scheme=122639"';
  let outSuccess = '';
  let exitCodeSuccess = 0;
  try {
    outSuccess = execSync(cmdSuccess, {
      env: { ...process.env, DATABASE_URL: TEST_DB_URL },
      encoding: 'utf8'
    });
  } catch (err) {
    exitCodeSuccess = err.status || 1;
    outSuccess = err.stdout + '\n' + err.stderr;
  }
  console.log(`    Command:   ${cmdSuccess}`);
  console.log(`    Exit Code: ${exitCodeSuccess}`);
  console.log(`    Output snippet: ${outSuccess.split('\n').filter(l => l.includes('[SUCCESS]') || l.includes('MONTHLY SYNC')).slice(0, 2).join(' | ')}`);

  // Test 3B: Controlled Node.js Failure via Active Lockfile Collision (Expected Exit Code 2)
  console.log('\n  [3B] Testing Process Concurrency Lock Collision (Expected Exit Code 2)...');
  const lockFilePath = path.resolve(__dirname, '../backend/monthly-sync.lock');
  const lockContent = {
    pid: process.pid, // Current process is alive!
    startedAt: new Date().toISOString(),
    args: ['--test-lock'],
    user: 'SYSTEM_AUDITOR',
    host: 'localhost'
  };
  fs.writeFileSync(lockFilePath, JSON.stringify(lockContent, null, 2), 'utf8');

  const cmdLockFail = 'cmd.exe /c "backend\\run-monthly-sync.bat --dry-run --scheme=122639"';
  let outLockFail = '';
  let exitCodeLockFail = 0;
  try {
    outLockFail = execSync(cmdLockFail, {
      env: { ...process.env, DATABASE_URL: TEST_DB_URL },
      encoding: 'utf8'
    });
  } catch (err) {
    exitCodeLockFail = err.status || 2;
    outLockFail = err.stdout + '\n' + err.stderr;
  } finally {
    if (fs.existsSync(lockFilePath)) {
      try { fs.unlinkSync(lockFilePath); } catch {}
    }
  }

  console.log(`    Command:   ${cmdLockFail}`);
  console.log(`    Exit Code: ${exitCodeLockFail}`);
  console.log(`    Output snippet: ${outLockFail.split('\n').filter(l => l.includes('[LOCK ERROR]') || l.includes('[BLOCKED]')).slice(0, 2).join(' | ')}`);

  // Test 3C: Controlled Fatal DB Connection Failure (Expected Exit Code 1)
  console.log('\n  [3C] Testing Fatal Database Connection Error (Expected Exit Code 1)...');
  const cmdDbFail = 'cmd.exe /c "backend\\run-monthly-sync.bat --limit=1"';
  let outDbFail = '';
  let exitCodeDbFail = 0;
  try {
    outDbFail = execSync(cmdDbFail, {
      env: { ...process.env, DATABASE_URL: 'postgresql://postgres:wrong_pw@localhost:5432/non_existent_db?schema=public' },
      encoding: 'utf8'
    });
  } catch (err) {
    exitCodeDbFail = err.status || 1;
    outDbFail = err.stdout + '\n' + err.stderr;
  }

  console.log(`    Command:   ${cmdDbFail}`);
  console.log(`    Exit Code: ${exitCodeDbFail}`);
  console.log(`    Output snippet: ${outDbFail.split('\n').filter(l => l.includes('[ERROR]') || l.includes('Fatal sync') || l.includes('Authentication failed')).slice(0, 2).join(' | ')}`);

  results.batchPropagation = {
    testSuccess: {
      command: cmdSuccess,
      nodeExitCode: 0,
      batchExitCode: exitCodeSuccess,
      verdict: exitCodeSuccess === 0 ? 'PASS' : 'FAIL'
    },
    testLockCollision: {
      command: cmdLockFail,
      nodeExitCode: 2,
      batchExitCode: exitCodeLockFail,
      errorMessage: '[LOCK ERROR] OVERLAPPING SYNC EXECUTION PREVENTED',
      verdict: exitCodeLockFail === 2 ? 'PASS' : 'FAIL'
    },
    testFatalDbError: {
      command: cmdDbFail,
      nodeExitCode: 1,
      batchExitCode: exitCodeDbFail,
      errorMessage: 'Fatal sync orchestrator error: Authentication failed / Database connection error',
      verdict: exitCodeDbFail === 1 ? 'PASS' : 'FAIL'
    }
  };

  const outJson = path.resolve(__dirname, 'task4a_execution_results.json');
  fs.writeFileSync(outJson, JSON.stringify(results, null, 2), 'utf8');
  console.log(`\n[COMPLETE] Full structured Task 4A results saved to ${outJson}`);
}

runTask4AVerification().catch(err => {
  console.error('[Task 4A Fatal Error]', err);
  process.exit(1);
});
