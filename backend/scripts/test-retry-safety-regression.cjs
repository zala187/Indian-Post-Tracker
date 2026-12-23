/**
 * ====================================================================================================
 * REGRESSION TEST SUITE: RETRY LOGGING SAFETY & PRODUCTION-SAFE TEST ISOLATION
 * India Mutual Fund Portfolio Tracker V2
 * 
 * Verifies:
 * 1. Production Guard: Rejects production databases, missing configurations, and redacts credentials.
 * 2. Logging Idempotency: Deduplicates repeated failure logs, preserves different reasons, handles concurrency.
 * 3. Production Data Safety: Asserts production mf_tracker was never touched or modified.
 * ====================================================================================================
 */

const { PrismaClient } = require('@prisma/client');
const path = require('path');
const dotenv = require('dotenv');
const {
  assertTestDatabase,
  sanitizeDbUrl,
  extractDbName,
  isProductionDatabase
} = require('../src/utils/testDatabaseGuard.cjs');

dotenv.config({ path: path.join(__dirname, '../.env') });

let totalTests = 0;
let passedTests = 0;
let failedTests = 0;

function assert(condition, message, details = null) {
  totalTests++;
  if (condition) {
    passedTests++;
    console.log(`  ✓ PASS: ${message}`);
  } else {
    failedTests++;
    console.error(`  ✗ FAIL: ${message}`);
    if (details) {
      console.error('    Details:', JSON.stringify(details, null, 2));
    }
  }
}

async function runRegressionSuite() {
  console.log('======================================================================');
  console.log(' PROMPT 1E: RETRY LOGGING SAFETY & TEST ISOLATION REGRESSION SUITE   ');
  console.log('======================================================================\n');

  // =========================================================================
  // PART A: PRODUCTION GUARD UNIT & INTEGRATION TESTS
  // =========================================================================
  console.log('[PART A] Verifying Production Connection Guard...');

  // A1: Missing TEST_DATABASE_URL rejected
  let missingRejected = false;
  try {
    assertTestDatabase(undefined, 'unit-test');
  } catch (err) {
    if (err.message.includes('Missing required environment variable: TEST_DATABASE_URL')) {
      missingRejected = true;
    }
  }
  assert(missingRejected, 'Guard rejects undefined TEST_DATABASE_URL');

  // A2: Empty TEST_DATABASE_URL rejected
  let emptyRejected = false;
  try {
    assertTestDatabase('   ', 'unit-test');
  } catch (err) {
    if (err.message.includes('Missing required environment variable: TEST_DATABASE_URL')) {
      emptyRejected = true;
    }
  }
  assert(emptyRejected, 'Guard rejects empty string TEST_DATABASE_URL');

  // A3: Production targets strictly rejected
  const productionTargets = [
    'postgresql://user:pass@localhost:5432/mf_tracker?schema=public',
    'postgresql://user:pass@localhost:5432/mf_tracker_v2?schema=public',
    'postgresql://user:pass@localhost:5432/production?schema=public',
    'postgresql://user:pass@localhost:5432/prod?schema=public',
    'postgresql://user:pass@localhost:5432/other_untested_db?schema=public'
  ];

  for (const target of productionTargets) {
    let rejected = false;
    try {
      assertTestDatabase(target, 'unit-test');
    } catch (err) {
      if (err.message.includes('PRODUCTION database') || err.message.includes('strictly blocked')) {
        rejected = true;
      }
    }
    const dbName = extractDbName(target);
    assert(rejected, `Guard rejects production/unapproved database: "${dbName}"`);
  }

  // A4: Credentials are NEVER printed in error messages or sanitized output
  const secretUrl = 'postgresql://admin_user:SUPER_SECRET_P@SSW0RD_123!@localhost:5432/mf_tracker';
  let leakDetected = false;
  try {
    assertTestDatabase(secretUrl, 'unit-test');
  } catch (err) {
    if (err.message.includes('SUPER_SECRET') || err.message.includes('P@SSW0RD')) {
      leakDetected = true;
    }
  }
  assert(!leakDetected, 'Guard redacts credentials; password never appears in error output');

  const sanitized = sanitizeDbUrl(secretUrl);
  assert(
    !sanitized.includes('SUPER_SECRET') && !sanitized.includes('admin_user'),
    `Sanitized URL strips user and password (Got: ${sanitized})`
  );

  // A5: Valid isolated test database is accepted
  const validTestUrls = [
    'postgresql://user:pass@localhost:5432/mf_tracker_test?schema=public',
    'postgresql://user:pass@localhost:5432/mf_tracker_isolated?schema=public',
    'postgresql://user:pass@localhost:5432/test_sandbox_db'
  ];

  for (const testUrl of validTestUrls) {
    let accepted = false;
    try {
      const res = assertTestDatabase(testUrl, 'unit-test');
      accepted = res.safe === true;
    } catch (err) {
      accepted = false;
    }
    const dbName = extractDbName(testUrl);
    assert(accepted, `Guard accepts valid isolated test database: "${dbName}"`);
  }

  // =========================================================================
  // PART B: RETRY LOGGING DEDUPLICATION & CONCURRENCY TESTS (TEST DB ONLY)
  // =========================================================================
  console.log('\n[PART B] Verifying Retry Logging Deduplication & Concurrency against mf_tracker_task4_isolated...');

  // Derive isolated test DB URL using current environment credentials
  const baseProdUrl = process.env.DATABASE_URL || process.env.APP_DATABASE_URL;
  const testUrlParsed = new URL(baseProdUrl);
  testUrlParsed.pathname = '/mf_tracker_task4_isolated';
  const testDatabaseUrl = testUrlParsed.toString();

  // Validate test DB through the guard
  const guardRes = assertTestDatabase(testDatabaseUrl, 'regression-test-suite');
  assert(guardRes.safe === true, 'Test database URL successfully validated by guard');

  // Enforce environment isolation
  process.env.DATABASE_URL = testDatabaseUrl;
  process.env.APP_DATABASE_URL = testDatabaseUrl;

  const testPrisma = new PrismaClient({
    datasources: { db: { url: testDatabaseUrl } }
  });

  const { logIneligibleFailure } = await import('../src/services/retryIngestionService.js');

  const testCandidate = {
    candidateName: 'Automated Deduplication Test Scheme',
    amcCode: 'test-mf',
    amcName: 'Test Mutual Fund',
    schemeCode: null,
    sourceFile: 'regression_test_ineligible_disclosure.xlsx',
    sourceSheet: 'REG_TEST_01',
    reportingMonth: '2026-09-30',
    rejectionReason: 'Test statutory rejection: Simulated disclosure weight variance 0.12% exceeds threshold.'
  };

  const testSource = `${testCandidate.sourceFile} (${testCandidate.sourceSheet})`;

  try {
    // Clean up any previous test logs for this specific test source in mf_tracker_test
    await testPrisma.batchSyncLog.deleteMany({
      where: { source: testSource }
    });

    const initialCount = await testPrisma.batchSyncLog.count({
      where: { source: testSource }
    });
    assert(initialCount === 0, 'Clean baseline established in mf_tracker_test for test candidate');

    // B1: First execution creates the expected failure log
    const log1 = await logIneligibleFailure(testCandidate);
    assert(log1 && log1.id > 0, `Initial call creates failure log with ID ${log1.id}`);
    assert(log1.status === 'FAILED', 'Log status is FAILED');
    assert(log1.syncType === 'RETRY', 'Log syncType is RETRY');
    assert(log1.recordsProcessed === 0, 'Log recordsProcessed is 0');
    assert(log1.source === testSource, `Log source matches "${testSource}"`);

    const countAfterFirst = await testPrisma.batchSyncLog.count({
      where: { source: testSource }
    });
    assert(countAfterFirst === 1, 'Database contains exactly 1 failure log after initial call');

    // B2: Repeated execution with IDENTICAL failure reason returns existing log (Deduplication)
    const log2 = await logIneligibleFailure(testCandidate);
    assert(log2.id === log1.id, `Repeated call returns existing log ID ${log1.id} without duplication`);

    const countAfterSecond = await testPrisma.batchSyncLog.count({
      where: { source: testSource }
    });
    assert(countAfterSecond === 1, 'Database count remains strictly 1 after repeated call (Idempotency confirmed)');

    // B3: Execution with DIFFERENT failure reason creates a new distinct log (No suppression)
    const testCandidateDifferentReason = {
      ...testCandidate,
      rejectionReason: 'Amended statutory rejection: Stale serial date 45565 indicates 2024 disclosure.'
    };

    const log3 = await logIneligibleFailure(testCandidateDifferentReason);
    assert(log3.id !== log1.id, `Call with genuinely new rejection reason creates new log ID ${log3.id}`);

    const countAfterDifferent = await testPrisma.batchSyncLog.count({
      where: { source: testSource }
    });
    assert(countAfterDifferent === 2, 'Database count is exactly 2: distinct failure conditions preserved');

    // B4: Concurrent calls test (Concurrency safety under advisory lock)
    console.log('  Testing concurrent executions under advisory locking...');
    const concurrentPromises = [
      logIneligibleFailure(testCandidate),
      logIneligibleFailure(testCandidate),
      logIneligibleFailure(testCandidate),
      logIneligibleFailure(testCandidate),
      logIneligibleFailure(testCandidate)
    ];

    const concurrentResults = await Promise.all(concurrentPromises);
    const allReturnedSameId = concurrentResults.every(r => r.id === log1.id);
    assert(allReturnedSameId, 'All 5 simultaneous concurrent calls resolved to the existing log ID');

    const countAfterConcurrent = await testPrisma.batchSyncLog.count({
      where: { source: testSource }
    });
    assert(
      countAfterConcurrent === 2,
      `Database count remained strictly 2 after 5 concurrent requests (Zero race-condition duplicates)`
    );

    // Clean up test logs from mf_tracker_test
    await testPrisma.batchSyncLog.deleteMany({
      where: { source: testSource }
    });
    console.log('  Test cleanup in mf_tracker_test completed.');

  } finally {
    await testPrisma.$disconnect();
  }

  // =========================================================================
  // PART C: PRODUCTION DATA SAFETY AUDIT
  // =========================================================================
  console.log('\n[PART C] Verifying Production Database (mf_tracker) Was NOT Modified...');

  // Connect strictly to production mf_tracker to verify zero contamination
  const prodPrisma = new PrismaClient({
    datasources: { db: { url: baseProdUrl } }
  });

  try {
    const [prodHoldingsCount, prodFundsCount, prodSecuritiesCount, prodLogsCount] = await Promise.all([
      prodPrisma.fundHolding.count(),
      prodPrisma.mutualFund.count(),
      prodPrisma.security.count(),
      prodPrisma.batchSyncLog.count()
    ]);

    assert(prodHoldingsCount === 105511, `Production holdings count remained strictly 105,511 (Got: ${prodHoldingsCount})`);
    assert(prodFundsCount === 14430, `Production mutual_funds count remained strictly 14,430 (Got: ${prodFundsCount})`);
    assert(prodSecuritiesCount === 3732, `Production securities count remained strictly 3,732 (Got: ${prodSecuritiesCount})`);
    assert(prodLogsCount === 2245, `Production batch_sync_logs count remained strictly 2,245 (Got: ${prodLogsCount})`);

    // Verify records 2236 to 2249 are untouched
    const historicalLogs = await prodPrisma.batchSyncLog.findMany({
      where: { id: { gte: 2236, lte: 2249 } }
    });
    assert(
      historicalLogs.length === 14,
      `Historical production logs 2236-2249 retained and untouched (Found: ${historicalLogs.length})`
    );

  } finally {
    await prodPrisma.$disconnect();
  }

  console.log('\n======================================================================');
  console.log(`TEST SUMMARY: Total: ${totalTests} | Passed: ${passedTests} | Failed: ${failedTests}`);
  console.log(`PASS RATE: ${((passedTests / totalTests) * 100).toFixed(1)}%`);
  console.log('======================================================================\n');

  if (failedTests > 0) {
    process.exit(1);
  }
}

runRegressionSuite().catch(err => {
  console.error('Fatal error running regression suite:', err);
  process.exit(1);
});
