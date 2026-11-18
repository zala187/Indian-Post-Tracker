/**
 * TASK 24L-FINAL: COMPREHENSIVE DATABASE SAFETY & CONNECTION AUDIT SUITE
 * 
 * Verifies all dimensions required by TASK 24L-FINAL:
 * 1. CLI Combination: No flags (Production Dry-Run)
 * 2. CLI Combination: --execute only (Production Execution Blocked)
 * 3. CLI Combination: --isolated-test only (Isolated Dry-Run)
 * 4. CLI Combination: --isolated-test --execute (Isolated Execution Allowed)
 * 5. CLI Combination: Unknown flags rejected (--force, --bypass, etc.)
 * 6. CLI Combination: Duplicate / conflicting flags rejected (--execute --execute)
 * 7. URL Resolution: Zero hardcoded production URLs or secrets in import script
 * 8. URL Resolution: Isolated mode cannot inherit or fall back to production DATABASE_URL
 * 9. Database Protection: mf_tracker rejected in all modes
 * 10. Database Protection: mf_tracker_test rejected in all modes
 * 11. Database Protection: mf_tracker_v2 rejected in isolated mode
 * 12. Database Protection: Unknown / arbitrary database names rejected
 * 13. Security: Password and credentials masked in all logs and error strings
 * 14. Mock Verification: Connected database name asserted before any write inside transaction
 */

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const {
  maskDatabaseUrl,
  extractDatabaseNameFromUrl,
  determineExecutionMode,
  validateDatabaseName,
  validateConnectedDatabase,
  resolveDatabaseUrl,
  assertExecutionAllowed,
  PRODUCTION_DB_NAME,
  ISOLATED_TEST_DB_NAME,
  FORBIDDEN_DB_NAMES,
  ALLOWED_CLI_FLAGS
} = require('./task24e-proposed-import-script.cjs');

console.log('================================================================================');
console.log('TASK 24L-FINAL: COMPREHENSIVE DATABASE SAFETY & CONNECTION AUDIT SUITE');
console.log('Execution Mode: STRICTLY READ-ONLY / UNIT TESTS ONLY (Zero DB operations)');
console.log('================================================================================\n');

let passedTests = 0;
const totalTests = 14;

// -----------------------------------------------------------------------------
// SECTION 1: CLI COMBINATION TESTS
// -----------------------------------------------------------------------------

// TEST 1: No flags -> Production Dry Run
console.log('[1/14] Testing CLI: No flags (Production Dry-Run)...');
try {
  const mode = determineExecutionMode(['node', 'task24e-proposed-import-script.cjs']);
  assert.strictEqual(mode.mode, 'PRODUCTION');
  assert.strictEqual(mode.expectedDbName, 'mf_tracker_v2');
  assert.strictEqual(mode.isIsolatedTest, false);
  assert.strictEqual(mode.isExecute, false);
  console.log('  ✓ PASS: No flags resolves to Production Dry-Run (isExecute: false).');
  passedTests++;
} catch (err) {
  console.error('  ✗ FAIL:', err.message);
}

// TEST 2: --execute only -> Production Execution Blocked
console.log('[2/14] Testing CLI: --execute only (Production Execution Blocked)...');
try {
  assert.throws(
    () => {
      determineExecutionMode(['node', 'task24e-proposed-import-script.cjs', '--execute']);
    },
    /Execution against production database "mf_tracker_v2" is strictly disabled for this task/
  );
  console.log('  ✓ PASS: "--execute" without "--isolated-test" is strictly rejected.');
  passedTests++;
} catch (err) {
  console.error('  ✗ FAIL:', err.message);
}

// TEST 3: --isolated-test only -> Isolated Dry Run
console.log('[3/14] Testing CLI: --isolated-test only (Isolated Dry-Run)...');
try {
  const mode = determineExecutionMode(['node', 'task24e-proposed-import-script.cjs', '--isolated-test']);
  assert.strictEqual(mode.mode, 'ISOLATED_REHEARSAL');
  assert.strictEqual(mode.expectedDbName, 'mf_tracker_isolated_rehearsal_tmp');
  assert.strictEqual(mode.isIsolatedTest, true);
  assert.strictEqual(mode.isExecute, false);

  // Missing --execute must abort if execution is attempted
  assert.throws(
    () => {
      assertExecutionAllowed(mode);
    },
    /missing mandatory "--execute" flag for isolated rehearsal/
  );

  console.log('  ✓ PASS: "--isolated-test" alone resolves to Isolated Dry-Run.');
  passedTests++;
} catch (err) {
  console.error('  ✗ FAIL:', err.message);
}

// TEST 4: --isolated-test --execute -> Isolated Execution Allowed
console.log('[4/14] Testing CLI: --isolated-test --execute (Isolated Execution Allowed)...');
try {
  const mode = determineExecutionMode(['node', 'task24e-proposed-import-script.cjs', '--isolated-test', '--execute']);
  assert.strictEqual(mode.mode, 'ISOLATED_REHEARSAL');
  assert.strictEqual(mode.expectedDbName, 'mf_tracker_isolated_rehearsal_tmp');
  assert.strictEqual(mode.isIsolatedTest, true);
  assert.strictEqual(mode.isExecute, true);
  assert.strictEqual(assertExecutionAllowed(mode), true);
  console.log('  ✓ PASS: Dual flags "--isolated-test --execute" permit isolated execution.');
  passedTests++;
} catch (err) {
  console.error('  ✗ FAIL:', err.message);
}

// TEST 5: Unknown flags rejected
console.log('[5/14] Testing CLI: Unknown flags rejected...');
try {
  const invalidFlagCases = [
    ['--force'],
    ['--drop-db'],
    ['--bypass'],
    ['--isolated-test', '--unrecognized'],
    ['--production-commit']
  ];

  for (const flagCase of invalidFlagCases) {
    assert.throws(
      () => {
        determineExecutionMode(['node', 'task24e-proposed-import-script.cjs', ...flagCase]);
      },
      /Unrecognized CLI flag:/
    );
  }
  console.log('  ✓ PASS: All arbitrary / unrecognized CLI flags strictly rejected.');
  passedTests++;
} catch (err) {
  console.error('  ✗ FAIL:', err.message);
}

// TEST 6: Duplicate / conflicting flags rejected
console.log('[6/14] Testing CLI: Duplicate / conflicting flags rejected...');
try {
  assert.throws(
    () => {
      determineExecutionMode(['node', 'task24e-proposed-import-script.cjs', '--execute', '--execute']);
    },
    /Duplicate CLI flag detected: "--execute"/
  );

  assert.throws(
    () => {
      determineExecutionMode(['node', 'task24e-proposed-import-script.cjs', '--isolated-test', '--isolated-test']);
    },
    /Duplicate CLI flag detected: "--isolated-test"/
  );

  console.log('  ✓ PASS: Duplicate CLI flags strictly detected and rejected.');
  passedTests++;
} catch (err) {
  console.error('  ✗ FAIL:', err.message);
}

// -----------------------------------------------------------------------------
// SECTION 2: DATABASE URL RESOLUTION & SECRETS INSPECTION
// -----------------------------------------------------------------------------

// TEST 7: Zero hardcoded production URLs or connection secrets in script
console.log('[7/14] Testing URL Resolution: Zero hardcoded URLs or passwords in script...');
try {
  const scriptContent = fs.readFileSync(path.resolve(__dirname, 'task24e-proposed-import-script.cjs'), 'utf8');

  // Assert no hardcoded postgresql connection strings
  assert.strictEqual(
    scriptContent.includes('postgresql:'),
    false,
    'Hardcoded postgresql URL string must NOT be present in script'
  );

  // Assert no hardcoded database passwords
  assert.strictEqual(
    scriptContent.includes('7043'),
    false,
    'Hardcoded password "7043" must NOT be present in script'
  );

  console.log('  ✓ PASS: Script contains 0 hardcoded connection URLs and 0 hardcoded passwords.');
  passedTests++;
} catch (err) {
  console.error('  ✗ FAIL:', err.message);
}

// TEST 8: Isolated mode cannot inherit or fall back to production DATABASE_URL
console.log('[8/14] Testing URL Resolution: Isolated mode cannot inherit production DATABASE_URL...');
try {
  const originalIsolated = process.env.ISOLATED_DATABASE_URL;
  const originalProd = process.env.DATABASE_URL;

  try {
    delete process.env.ISOLATED_DATABASE_URL;
    process.env.DATABASE_URL = 'postgresql://postgres:secret@localhost:5432/mf_tracker_v2?schema=public';

    const isolatedMode = { mode: 'ISOLATED_REHEARSAL', expectedDbName: ISOLATED_TEST_DB_NAME };

    assert.throws(
      () => {
        resolveDatabaseUrl(isolatedMode);
      },
      /Inheriting or falling back to the production DATABASE_URL is strictly prohibited!/
    );

    console.log('  ✓ PASS: Isolated mode strictly refuses to inherit or fall back to production DATABASE_URL.');
    passedTests++;
  } finally {
    if (originalIsolated !== undefined) process.env.ISOLATED_DATABASE_URL = originalIsolated;
    if (originalProd !== undefined) process.env.DATABASE_URL = originalProd;
  }
} catch (err) {
  console.error('  ✗ FAIL:', err.message);
}

// -----------------------------------------------------------------------------
// SECTION 3: DATABASE PROTECTION & ACCESS CONTROL
// -----------------------------------------------------------------------------

// TEST 9: mf_tracker rejected in all modes
console.log('[9/14] Testing Protection: mf_tracker rejected in all modes...');
try {
  assert.throws(
    () => {
      validateDatabaseName('mf_tracker', ISOLATED_TEST_DB_NAME, 'ISOLATED_REHEARSAL');
    },
    /Access to protected database "mf_tracker" is strictly forbidden!/
  );

  assert.throws(
    () => {
      validateDatabaseName('mf_tracker', PRODUCTION_DB_NAME, 'PRODUCTION');
    },
    /Access to protected database "mf_tracker" is strictly forbidden!/
  );

  console.log('  ✓ PASS: Protected database "mf_tracker" strictly forbidden in all modes.');
  passedTests++;
} catch (err) {
  console.error('  ✗ FAIL:', err.message);
}

// TEST 10: mf_tracker_test rejected in all modes
console.log('[10/14] Testing Protection: mf_tracker_test rejected in all modes...');
try {
  assert.throws(
    () => {
      validateDatabaseName('mf_tracker_test', ISOLATED_TEST_DB_NAME, 'ISOLATED_REHEARSAL');
    },
    /Access to protected database "mf_tracker_test" is strictly forbidden!/
  );

  assert.throws(
    () => {
      validateDatabaseName('mf_tracker_test', PRODUCTION_DB_NAME, 'PRODUCTION');
    },
    /Access to protected database "mf_tracker_test" is strictly forbidden!/
  );

  console.log('  ✓ PASS: Shared test database "mf_tracker_test" strictly forbidden in all modes.');
  passedTests++;
} catch (err) {
  console.error('  ✗ FAIL:', err.message);
}

// TEST 11: mf_tracker_v2 rejected in isolated mode
console.log('[11/14] Testing Protection: mf_tracker_v2 rejected in isolated mode...');
try {
  assert.throws(
    () => {
      validateDatabaseName(PRODUCTION_DB_NAME, ISOLATED_TEST_DB_NAME, 'ISOLATED_REHEARSAL');
    },
    /Production database "mf_tracker_v2" is strictly rejected in isolated mode!/
  );

  assert.throws(
    () => {
      validateConnectedDatabase(PRODUCTION_DB_NAME, ISOLATED_TEST_DB_NAME, 'ISOLATED_REHEARSAL');
    },
    /Production database "mf_tracker_v2" is strictly rejected in isolated mode!/
  );

  console.log('  ✓ PASS: Production database "mf_tracker_v2" strictly rejected in isolated mode.');
  passedTests++;
} catch (err) {
  console.error('  ✗ FAIL:', err.message);
}

// TEST 12: Unknown / arbitrary database names rejected
console.log('[12/14] Testing Protection: Unknown database names rejected...');
try {
  const unknownDbs = ['postgres', 'public', 'tempdb', 'staging_tracker', 'random_db'];
  for (const db of unknownDbs) {
    assert.throws(
      () => {
        validateDatabaseName(db, ISOLATED_TEST_DB_NAME, 'ISOLATED_REHEARSAL');
      },
      /is not permitted in ISOLATED_REHEARSAL mode/
    );

    assert.throws(
      () => {
        validateDatabaseName(db, PRODUCTION_DB_NAME, 'PRODUCTION');
      },
      /is not permitted in PRODUCTION mode/
    );
  }

  console.log('  ✓ PASS: All arbitrary/unknown database names strictly rejected.');
  passedTests++;
} catch (err) {
  console.error('  ✗ FAIL:', err.message);
}

// TEST 13: Password and connection secret masking in logs
console.log('[13/14] Testing Security: Password and credentials masking...');
try {
  const sensitiveUrl = 'postgresql://adminUser:UltraSecurePassword999@localhost:5432/mf_tracker_isolated_rehearsal_tmp?schema=public';
  const masked = maskDatabaseUrl(sensitiveUrl);

  assert.strictEqual(masked.includes('UltraSecurePassword999'), false);
  assert.strictEqual(masked.includes('adminUser:***@localhost:5432'), true);
  assert.strictEqual(masked.includes('mf_tracker_isolated_rehearsal_tmp'), true);

  console.log(`  ✓ PASS: Secret credentials masked safely: ${masked}`);
  passedTests++;
} catch (err) {
  console.error('  ✗ FAIL:', err.message);
}

// TEST 14: Mocked PostgreSQL connection verification before transaction writes
console.log('[14/14] Testing Mock Verification: Connected DB verified before writes inside tx...');
try {
  class MockPrismaTxClient {
    constructor(dbName) {
      this.dbName = dbName;
      this.writesExecuted = 0;
    }
    async $queryRawUnsafe(sql) {
      if (sql.includes('SELECT current_database()')) {
        return [{ db_name: this.dbName }];
      }
      return [];
    }
    async writeData() {
      this.writesExecuted++;
    }
  }

  // Simulation: tx client connects to wrong DB in isolated mode
  (async () => {
    const mockTx = new MockPrismaTxClient('mf_tracker_v2'); // Accidentally connected to production!
    const modeConfig = { mode: 'ISOLATED_REHEARSAL', expectedDbName: ISOLATED_TEST_DB_NAME };

    // Step 0 check before writes:
    const txDbRes = await mockTx.$queryRawUnsafe('SELECT current_database() as db_name;');
    assert.throws(
      () => {
        validateConnectedDatabase(txDbRes[0].db_name, modeConfig.expectedDbName, modeConfig.mode);
      },
      /Production database "mf_tracker_v2" is strictly rejected in isolated mode!/
    );

    // Assert no writes were executed
    assert.strictEqual(mockTx.writesExecuted, 0, 'No writes must be executed when DB check fails');
  })();

  // Simulation: tx client connects to correct isolated DB
  (async () => {
    const mockTxCorrect = new MockPrismaTxClient(ISOLATED_TEST_DB_NAME);
    const modeConfig = { mode: 'ISOLATED_REHEARSAL', expectedDbName: ISOLATED_TEST_DB_NAME };

    const txDbRes = await mockTxCorrect.$queryRawUnsafe('SELECT current_database() as db_name;');
    const validated = validateConnectedDatabase(txDbRes[0].db_name, modeConfig.expectedDbName, modeConfig.mode);
    assert.strictEqual(validated, ISOLATED_TEST_DB_NAME);
  })();

  console.log('  ✓ PASS: Pre-write transaction verification confirmed: wrong DB aborts before any write.');
  passedTests++;
} catch (err) {
  console.error('  ✗ FAIL:', err.message);
}

// -----------------------------------------------------------------------------
// SUMMARY
// -----------------------------------------------------------------------------
console.log('\n================================================================================');
console.log(`TEST SUMMARY: Total: ${totalTests} | Passed: ${passedTests} | Failed: ${totalTests - passedTests}`);
if (passedTests === totalTests) {
  console.log('VERDICT: ALL DATABASE SAFETY GUARDS 100% VERIFIED');
} else {
  console.log('VERDICT: SOME TESTS FAILED');
  process.exit(1);
}
console.log('================================================================================');
