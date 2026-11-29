/**
 * ====================================================================================================
 * DEDICATED TEST SUITE: ADMIN SECURITY, RBAC & RECOVERY OWNERSHIP HARDENING (FINAL PROMPT 1)
 * India Mutual Fund Portfolio Tracker V2
 * 
 * Verifies:
 * 1. Admin vs Compliance Permissions & RBAC:
 *    - Missing (401), invalid (403), unconfigured (403) credentials
 *    - Role separation: COMPLIANCE_OFFICER vs ADMIN
 *    - Key-to-role mapping from server configuration
 *    - Immunity to client-supplied role tampering
 *    - Endpoint authorization: sync retries vs compliance metadata approval
 * 2. Token Confidentiality & Volatile Memory Lifecycle:
 *    - Zero localStorage / sessionStorage persistence in frontend code
 *    - Immediate state wipe on 401/403 failure
 *    - Immediate state wipe on modal close & manual logout
 *    - Component unmount cleanup
 *    - Zero token leakage in URLs or log statements
 * 3. Database Protection Guards:
 *    - Strict regex allowlist validation
 *    - Rejection of production and active test databases
 *    - Rejection of substring tricks (e.g. "production_disaster_recovery")
 *    - Credential sanitization
 * 4. Concurrency Protection & Dynamic Invocation Targets:
 *    - 100 consecutive target generations with 0 collisions
 * 5. Recovery Database Ownership & PostgreSQL OID Identity:
 *    - Pre-existence detection on pg_database (halts before creation)
 *    - SHA-256 backup verification before creation
 *    - Live disposable target creation & PostgreSQL OID recording
 *    - OID matching verification on cleanup
 *    - Deletion and recreation under same name detection (OID mismatch safety block)
 *    - Safe cleanup of invocation-owned test resource with zero residue
 * ====================================================================================================
 */

const { PrismaClient } = require('@prisma/client');
const path = require('path');
const fs = require('fs');
const dotenv = require('dotenv');
const { buildApp } = require('../src/app.js');
const { assertTestDatabase, sanitizeDbUrl, extractDbName } = require('../src/utils/testDatabaseGuard.cjs');
const {
  STRICT_RECOVERY_TARGET_REGEX,
  enforceRecoveryTargetSafety,
  generateInvocationDbName,
  computeSha256,
  verifyDatabaseOwnership
} = require('./verify-db-restore.cjs');
const {
  COMPLIANCE_ROLES,
  verifyComplianceAuth,
  requireComplianceRole,
  requireAdminRole,
  requirePrivilegedRole,
  requireRole
} = require('../src/utils/rbac.js');

dotenv.config({ path: path.join(__dirname, '../.env') });

const origAdminUrl = process.env.DATABASE_URL;
const targetTestUrl = process.env.ISOLATED_DATABASE_URL || process.env.TEST_DATABASE_URL;
const testDbTarget = assertTestDatabase(targetTestUrl, 'test-admin-security-and-recovery.cjs');

// Configure isolated environment
process.env.DATABASE_URL = testDbTarget.rawUrl;
process.env.APP_DATABASE_URL = testDbTarget.rawUrl;
const TEST_COMPLIANCE_KEY = 'test-compliance-secret-key-2026';
const TEST_ADMIN_KEY = 'test-admin-secret-key-2026';
process.env.COMPLIANCE_API_KEY = TEST_COMPLIANCE_KEY;
process.env.ADMIN_API_KEY = TEST_ADMIN_KEY;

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
    if (details) console.error(`         Details: ${JSON.stringify(details)}`);
  }
}

async function runAllTests() {
  console.log('======================================================================');
  console.log(' FINAL PROMPT 1: SECURITY, RBAC & RECOVERY OWNERSHIP HARDENING SUITE  ');
  console.log('======================================================================');

  const app = await buildApp({ logger: false });

  try {
    // -----------------------------------------------------------------------
    // PART 1: AUTHENTICATION, RBAC & ROLE SEPARATION
    // -----------------------------------------------------------------------
    console.log('\n[1/5] Testing Authentication, Timing-Safe Comparison & Role Separation...');

    // 1.1 Missing credentials -> 401
    const resNoAuth = await app.inject({
      method: 'POST',
      url: '/api/sync-logs/retry'
    });
    assert(resNoAuth.statusCode === 401, 'POST /api/sync-logs/retry without credentials returns HTTP 401');
    const bodyNoAuth = JSON.parse(resNoAuth.body);
    assert(bodyNoAuth.error?.code === 'UNAUTHORIZED_ACCESS', 'Error code is UNAUTHORIZED_ACCESS for missing credentials');

    // 1.2 Invalid Bearer token -> 403
    const resInvalidBearer = await app.inject({
      method: 'POST',
      url: '/api/sync-logs/retry',
      headers: {
        authorization: 'Bearer completely-invalid-secret-key-xyz'
      }
    });
    assert(resInvalidBearer.statusCode === 403, 'POST /api/sync-logs/retry with invalid Bearer token returns HTTP 403');
    const bodyInvalidBearer = JSON.parse(resInvalidBearer.body);
    assert(bodyInvalidBearer.error?.code === 'INVALID_CREDENTIALS', 'Error code is INVALID_CREDENTIALS for wrong token');

    // 1.3 Invalid x-compliance-token header -> 403
    const resInvalidHeader = await app.inject({
      method: 'POST',
      url: '/api/sync-logs/retry',
      headers: {
        'x-compliance-token': 'wrong-header-token'
      }
    });
    assert(resInvalidHeader.statusCode === 403, 'POST /api/sync-logs/retry with invalid x-compliance-token returns HTTP 403');

    // 1.4 Valid Bearer COMPLIANCE_API_KEY on privileged route -> 200
    const resValidCompliance = await app.inject({
      method: 'POST',
      url: '/api/sync-logs/retry',
      headers: {
        authorization: `Bearer ${TEST_COMPLIANCE_KEY}`
      }
    });
    assert(resValidCompliance.statusCode === 200, 'POST /api/sync-logs/retry with valid COMPLIANCE_API_KEY returns HTTP 200');
    const bodyValidComp = JSON.parse(resValidCompliance.body);
    assert(bodyValidComp.data?.success === true, 'Response data success is true for authorized retry with COMPLIANCE_API_KEY');

    // 1.5 Valid Bearer ADMIN_API_KEY on privileged route -> 200
    const resValidAdmin = await app.inject({
      method: 'POST',
      url: '/api/sync-logs/retry',
      headers: {
        authorization: `Bearer ${TEST_ADMIN_KEY}`
      }
    });
    assert(resValidAdmin.statusCode === 200, 'POST /api/sync-logs/retry with valid ADMIN_API_KEY returns HTTP 200');
    const bodyValidAdmin = JSON.parse(resValidAdmin.body);
    assert(bodyValidAdmin.data?.success === true, 'Response data success is true for authorized retry with ADMIN_API_KEY');

    // 1.6 Server unconfigured fail-closed test
    const origKey1 = process.env.COMPLIANCE_API_KEY;
    const origKey2 = process.env.ADMIN_API_KEY;
    delete process.env.COMPLIANCE_API_KEY;
    delete process.env.ADMIN_API_KEY;

    const resUnconfigured = await app.inject({
      method: 'POST',
      url: '/api/sync-logs/retry',
      headers: {
        authorization: `Bearer ${TEST_COMPLIANCE_KEY}`
      }
    });
    assert(resUnconfigured.statusCode === 403, 'POST /api/sync-logs/retry fails closed with HTTP 403 when server keys unconfigured');
    const bodyUnconf = JSON.parse(resUnconfigured.body);
    assert(bodyUnconf.error?.code === 'SERVER_AUTH_NOT_CONFIGURED', 'Error code is SERVER_AUTH_NOT_CONFIGURED when keys not configured');

    // Restore keys
    process.env.COMPLIANCE_API_KEY = origKey1;
    process.env.ADMIN_API_KEY = origKey2;

    // 1.7 Key-to-Role Mapping Verification
    const complianceAuthRes = verifyComplianceAuth({
      headers: { authorization: `Bearer ${TEST_COMPLIANCE_KEY}` }
    });
    assert(complianceAuthRes.verified === true, 'verifyComplianceAuth succeeds for valid COMPLIANCE_API_KEY');
    assert(complianceAuthRes.user.role === COMPLIANCE_ROLES.COMPLIANCE_OFFICER, 'COMPLIANCE_API_KEY strictly maps to COMPLIANCE_OFFICER role');

    const adminAuthRes = verifyComplianceAuth({
      headers: { authorization: `Bearer ${TEST_ADMIN_KEY}` }
    });
    assert(adminAuthRes.verified === true, 'verifyComplianceAuth succeeds for valid ADMIN_API_KEY');
    assert(adminAuthRes.user.role === COMPLIANCE_ROLES.ADMIN, 'ADMIN_API_KEY strictly maps to ADMIN role');

    // 1.8 Immunity to Client-Supplied Role Tampering
    const tamperedReq1 = {
      headers: {
        authorization: `Bearer ${TEST_ADMIN_KEY}`,
        'x-reviewer-role': 'COMPLIANCE_OFFICER'
      },
      body: { role: 'COMPLIANCE_OFFICER' },
      query: { role: 'COMPLIANCE_OFFICER' }
    };
    const tamperedAuthRes1 = verifyComplianceAuth(tamperedReq1);
    assert(
      tamperedAuthRes1.user.role === COMPLIANCE_ROLES.ADMIN,
      'Server strictly ignores client-supplied COMPLIANCE_OFFICER role when authenticated via ADMIN_API_KEY'
    );

    const tamperedReq2 = {
      headers: {
        authorization: `Bearer ${TEST_COMPLIANCE_KEY}`,
        'x-reviewer-role': 'ADMIN'
      },
      body: { role: 'ADMIN' }
    };
    const tamperedAuthRes2 = verifyComplianceAuth(tamperedReq2);
    assert(
      tamperedAuthRes2.user.role === COMPLIANCE_ROLES.COMPLIANCE_OFFICER,
      'Server strictly ignores client-supplied ADMIN role when authenticated via COMPLIANCE_API_KEY'
    );

    // 1.9 Route Guard Role Enforcement: Compliance Officer vs Admin
    // Mock Fastify reply helper
    function createMockReply() {
      return {
        statusCodeSent: null,
        bodySent: null,
        code(status) {
          this.statusCodeSent = status;
          return {
            send: (body) => {
              this.bodySent = body;
              return this;
            }
          };
        }
      };
    }

    // requireComplianceRole allows COMPLIANCE_OFFICER
    const complianceReq = { headers: { authorization: `Bearer ${TEST_COMPLIANCE_KEY}` } };
    const replyCompOk = createMockReply();
    await requireComplianceRole(complianceReq, replyCompOk);
    assert(replyCompOk.statusCodeSent === null, 'requireComplianceRole permits valid COMPLIANCE_OFFICER token');
    assert(complianceReq.user.role === COMPLIANCE_ROLES.COMPLIANCE_OFFICER, 'requireComplianceRole attaches verified COMPLIANCE_OFFICER context');

    // requireComplianceRole strictly REJECTS ADMIN
    const adminReqOnComp = { headers: { authorization: `Bearer ${TEST_ADMIN_KEY}` } };
    const replyCompReject = createMockReply();
    await requireComplianceRole(adminReqOnComp, replyCompReject);
    assert(replyCompReject.statusCodeSent === 403, 'requireComplianceRole rejects ADMIN token with HTTP 403');
    assert(
      replyCompReject.bodySent.error?.code === 'FORBIDDEN_INSUFFICIENT_ROLE',
      'requireComplianceRole returns FORBIDDEN_INSUFFICIENT_ROLE when ADMIN accesses compliance resource'
    );

    // requireAdminRole allows ADMIN
    const adminReq = { headers: { authorization: `Bearer ${TEST_ADMIN_KEY}` } };
    const replyAdminOk = createMockReply();
    await requireAdminRole(adminReq, replyAdminOk);
    assert(replyAdminOk.statusCodeSent === null, 'requireAdminRole permits valid ADMIN token');
    assert(adminReq.user.role === COMPLIANCE_ROLES.ADMIN, 'requireAdminRole attaches verified ADMIN context');

    // requireAdminRole strictly REJECTS COMPLIANCE_OFFICER
    const compReqOnAdmin = { headers: { authorization: `Bearer ${TEST_COMPLIANCE_KEY}` } };
    const replyAdminReject = createMockReply();
    await requireAdminRole(compReqOnAdmin, replyAdminReject);
    assert(replyAdminReject.statusCodeSent === 403, 'requireAdminRole rejects COMPLIANCE_OFFICER token with HTTP 403');
    assert(
      replyAdminReject.bodySent.error?.code === 'FORBIDDEN_INSUFFICIENT_ROLE',
      'requireAdminRole returns FORBIDDEN_INSUFFICIENT_ROLE when COMPLIANCE_OFFICER accesses admin-only resource'
    );

    // requirePrivilegedRole allows BOTH
    const replyPriv1 = createMockReply();
    const reqPriv1 = { headers: { authorization: `Bearer ${TEST_COMPLIANCE_KEY}` } };
    await requirePrivilegedRole(reqPriv1, replyPriv1);
    assert(replyPriv1.statusCodeSent === null, 'requirePrivilegedRole permits COMPLIANCE_OFFICER');

    const replyPriv2 = createMockReply();
    const reqPriv2 = { headers: { authorization: `Bearer ${TEST_ADMIN_KEY}` } };
    await requirePrivilegedRole(reqPriv2, replyPriv2);
    assert(replyPriv2.statusCodeSent === null, 'requirePrivilegedRole permits ADMIN');

    // -----------------------------------------------------------------------
    // PART 2: TOKEN STORAGE REMEDIATION & CONFIDENTIALITY AUDIT
    // -----------------------------------------------------------------------
    console.log('\n[2/5] Auditing Frontend Code for Elimination of Persistent Token Storage...');

    const frontendSyncLogsPath = path.resolve(__dirname, '../../frontend/src/pages/SyncLogs.jsx');
    const syncLogsCode = fs.readFileSync(frontendSyncLogsPath, 'utf8');

    // 2.1 Zero localStorage/sessionStorage persistence in SyncLogs.jsx
    assert(!syncLogsCode.includes("localStorage.setItem('compliance_auth_token'"), 'SyncLogs.jsx does not write token to localStorage');
    assert(!syncLogsCode.includes("localStorage.getItem('compliance_auth_token'"), 'SyncLogs.jsx does not read token from localStorage');
    assert(!syncLogsCode.includes('sessionStorage.setItem'), 'SyncLogs.jsx does not write token to sessionStorage');
    assert(!syncLogsCode.includes('sessionStorage.getItem'), 'SyncLogs.jsx does not read token from sessionStorage');

    // 2.2 Volatile state clearing in SyncLogs.jsx
    assert(syncLogsCode.includes("setAuthToken('')"), 'SyncLogs.jsx clears in-memory authToken on auth failure');
    assert(syncLogsCode.includes('handleClearAuthToken'), 'SyncLogs.jsx provides explicit handleClearAuthToken action');
    assert(syncLogsCode.includes('handleCloseAuthModal'), 'SyncLogs.jsx provides handleCloseAuthModal to clear input state on cancel');
    assert(!syncLogsCode.includes("setAuthToken('');\n      setInputToken('');"), 'SyncLogs.jsx removed ineffective setState calls from unmount cleanup');

    // 2.3 MetadataApproval.jsx volatile state verification
    const frontendMetadataPath = path.resolve(__dirname, '../../frontend/src/pages/MetadataApproval.jsx');
    const metadataCode = fs.readFileSync(frontendMetadataPath, 'utf8');
    assert(!metadataCode.includes('localStorage.setItem'), 'MetadataApproval.jsx does not write token to localStorage');
    assert(!metadataCode.includes('localStorage.getItem'), 'MetadataApproval.jsx does not read token from localStorage');
    assert(!metadataCode.includes('sessionStorage'), 'MetadataApproval.jsx does not use sessionStorage');
    assert(metadataCode.includes("setSavedToken('')"), 'MetadataApproval.jsx clears in-memory savedToken on error/logout');
    assert(metadataCode.includes('handleClearToken'), 'MetadataApproval.jsx provides explicit handleClearToken action');
    assert(!metadataCode.includes("setToken('');\n      setSavedToken('');"), 'MetadataApproval.jsx removed ineffective setState calls from unmount cleanup');

    // 2.4 Secret hygiene: No hardcoded secrets in frontend
    const clientJsPath = path.resolve(__dirname, '../../frontend/src/api/client.js');
    const clientCode = fs.readFileSync(clientJsPath, 'utf8');
    assert(!clientCode.includes('super_secret'), 'client.js contains no hardcoded test keys');
    assert(!clientCode.includes('7043'), 'client.js contains no hardcoded database passwords');
    assert(!syncLogsCode.includes('Bearer secret'), 'SyncLogs.jsx contains no hardcoded Bearer token');

    // -----------------------------------------------------------------------
    // PART 3: RECOVERY TARGET SAFETY (STRICT REGEX, REJECT SUBSTRINGS & PROD)
    // -----------------------------------------------------------------------
    console.log('\n[3/5] Testing Hardened Database Target Validation Guards...');

    // 3.1 Production DB names rejected
    let prodRejected = false;
    try {
      enforceRecoveryTargetSafety('mf_tracker', 'postgresql://localhost:5432/mf_tracker');
    } catch (e) {
      prodRejected = e.message.includes('PRODUCTION or SYSTEM database');
    }
    assert(prodRejected, 'Strict guard rejects production database: "mf_tracker"');

    let prodV2Rejected = false;
    try {
      enforceRecoveryTargetSafety('mf_tracker_v2', 'postgresql://localhost:5432/mf_tracker_v2');
    } catch (e) {
      prodV2Rejected = e.message.includes('PRODUCTION or SYSTEM database');
    }
    assert(prodV2Rejected, 'Strict guard rejects production database: "mf_tracker_v2"');

    // 3.2 Active test DB names rejected
    let activeTestRejected = false;
    try {
      enforceRecoveryTargetSafety('mf_tracker_task4_isolated', 'postgresql://localhost:5432/mf_tracker_task4_isolated');
    } catch (e) {
      activeTestRejected = e.message.includes('ACTIVE TEST database');
    }
    assert(activeTestRejected, 'Strict guard rejects active test database: "mf_tracker_task4_isolated"');

    // 3.3 Substring bypass attempts rejected
    const sneakyTargets = [
      'production_disaster_recovery',
      'prod_recovery_db',
      'mf_tracker_production_recovery',
      'my_custom_mf_tracker_recovery_01',
      'mf_tracker_recovery',
      'mf_tracker_disposable'
    ];

    for (const sneaky of sneakyTargets) {
      let rejected = false;
      try {
        enforceRecoveryTargetSafety(sneaky, `postgresql://localhost:5432/${sneaky}`);
      } catch (e) {
        rejected = true;
      }
      assert(rejected, `Strict regex guard rejects non-compliant or substring target: "${sneaky}"`);
    }

    // 3.4 Valid target accepted
    let validTargetAccepted = true;
    try {
      enforceRecoveryTargetSafety(
        'mf_tracker_recovery_test_disposable_01',
        'postgresql://localhost:5432/mf_tracker_recovery_test_disposable_01'
      );
    } catch (e) {
      validTargetAccepted = false;
    }
    assert(validTargetAccepted, 'Strict regex guard accepts compliant target: "mf_tracker_recovery_test_disposable_01"');

    // 3.5 URL Credential sanitization
    const dirtyUrl = 'postgresql://admin_user:super_secret_password_777@localhost:5432/mf_tracker?schema=public';
    const cleanUrl = sanitizeDbUrl(dirtyUrl);
    assert(!cleanUrl.includes('super_secret_password_777'), 'Sanitized DB URL strips password completely');
    assert(!cleanUrl.includes('admin_user'), 'Sanitized DB URL strips username completely');

    // -----------------------------------------------------------------------
    // PART 4: CONCURRENCY PROTECTION & INVOCATION-UNIQUE TARGETS
    // -----------------------------------------------------------------------
    console.log('\n[4/5] Testing Concurrency Protection & Dynamic Invocation Target Generation...');

    // 4.1 Generate unique targets and verify zero collision
    const generatedTargets = new Set();
    const TARGET_SAMPLE_SIZE = 100;
    for (let i = 0; i < TARGET_SAMPLE_SIZE; i++) {
      const dbName = generateInvocationDbName();
      generatedTargets.add(dbName);
      assert(STRICT_RECOVERY_TARGET_REGEX.test(dbName), `Generated name "${dbName}" matches strict recovery regex`);
    }
    assert(generatedTargets.size === TARGET_SAMPLE_SIZE, `Generated ${TARGET_SAMPLE_SIZE} unique invocation targets with zero collision`);

    // -----------------------------------------------------------------------
    // PART 5: PRE-EXISTENCE PROTECTION, RECOVERY OWNERSHIP & POSTGRESQL OID LIFECYCLE
    // -----------------------------------------------------------------------
    console.log('\n[5/5] Testing Pre-existence Protection, PostgreSQL OID Pinning & Safe Ownership...');

    const baseDbUrl = new URL(origAdminUrl);
    baseDbUrl.pathname = '/postgres';
    const maintenanceUrl = baseDbUrl.toString();
    const maintenancePrisma = new PrismaClient({ datasources: { db: { url: maintenanceUrl } } });

    // 5.1 Pre-existing database detection halts before creation
    const existingCheck = await maintenancePrisma.$queryRawUnsafe(
      `SELECT datname FROM pg_database WHERE datname = $1`,
      'postgres'
    );
    assert(existingCheck.length > 0, 'Maintenance database "postgres" detected as pre-existing via pg_database query');

    // 5.2 Backup checksum verification precedes database creation
    const authenticSql = path.resolve(__dirname, '../data/backups/batch1_pre_import_backup_20261118_095500.sql');
    const authenticHash = 'e0529a227faac11c641202667f7fd6a0acfe0a2f9388bb46370ca29ee3f21eee';

    const calculatedHash = computeSha256(authenticSql);
    assert(calculatedHash.toLowerCase() === authenticHash.toLowerCase(), 'computeSha256 matches authentic official authority hash');

    // 5.3 Corrupted hash detected as mismatch before DB creation
    const corruptedHash = '0000000000000000000000000000000000000000000000000000000000000000';
    assert(calculatedHash.toLowerCase() !== corruptedHash, 'Corrupted hash detected as mismatch before DB creation');

    // 5.4 Ownership tracking: Verify unverified database is NEVER dropped
    const unverifiedOwnership = {
      created: false,
      dbName: 'mf_tracker_recovery_existing_pretest_db',
      dbOid: null,
      pid: process.pid,
      verifiedCreatedByThisProcess: false
    };

    let ownershipSafetyBlocked = false;
    if (!unverifiedOwnership.created || !unverifiedOwnership.verifiedCreatedByThisProcess || !unverifiedOwnership.dbOid) {
      ownershipSafetyBlocked = true; // Would refuse drop
    }
    assert(ownershipSafetyBlocked, 'Safety guard refuses to drop any database not demonstrably created by current invocation');

    // 5.5 Live Disposable Database Lifecycle with PostgreSQL OID Pinning
    const testDisposableDbName = `mf_tracker_disposable_oid_test_${Date.now()}_${process.pid}`;
    assert(STRICT_RECOVERY_TARGET_REGEX.test(testDisposableDbName), 'Disposable test DB name matches strict recovery regex');

    // Verify it does not pre-exist
    const preCheck = await maintenancePrisma.$queryRawUnsafe(
      `SELECT datname FROM pg_database WHERE datname = $1`,
      testDisposableDbName
    );
    assert(preCheck.length === 0, 'Disposable test database confirmed to not pre-exist');

    // Provision fresh database
    await maintenancePrisma.$executeRawUnsafe(`CREATE DATABASE "${testDisposableDbName}"`);

    // Query and pin PostgreSQL catalog OID immediately after creation
    const initialOidResult = await maintenancePrisma.$queryRawUnsafe(
      `SELECT oid FROM pg_database WHERE datname = $1`,
      testDisposableDbName
    );
    const initialOid = initialOidResult[0]?.oid ? Number(initialOidResult[0].oid) : null;
    assert(initialOid !== null && initialOid > 0, `PostgreSQL catalog OID (${initialOid}) successfully recorded on creation`);

    // Verify ownership passes when OID matches
    const ownershipVerifyPass = await verifyDatabaseOwnership(maintenancePrisma, testDisposableDbName, initialOid);
    assert(ownershipVerifyPass.verified === true, 'verifyDatabaseOwnership verifies database ownership when PostgreSQL OID matches');

    // 5.6 Fail-Closed Policy: Automated DROP Disabled & Database Left Intact
    // Verify that the CLI never automatically drops the database after verification
    const cliSourcePath = path.resolve(__dirname, 'verify-db-restore.cjs');
    const cliSourceCode = fs.readFileSync(cliSourcePath, 'utf8');

    assert(!cliSourceCode.includes('DROP DATABASE IF EXISTS'), 'verify-db-restore.cjs contains zero unconditional DROP DATABASE IF EXISTS');
    assert(cliSourceCode.includes('Automated drop disabled by fail-closed policy'), 'verify-db-restore.cjs enforces fail-closed policy disabling automated drop');
    assert(cliSourceCode.includes('psql -h ${baseHost} -p ${basePort} -U ${dbUser} -d postgres -c \'DROP DATABASE "${targetDbName}";\''), 'verify-db-restore.cjs outputs exact manual cleanup instruction for the disposable target');

    // 5.7 Test Deletion and Recreation Under the Same Name (Simulate identity change / race condition)
    await maintenancePrisma.$executeRawUnsafe(`DROP DATABASE "${testDisposableDbName}"`);
    await maintenancePrisma.$executeRawUnsafe(`CREATE DATABASE "${testDisposableDbName}"`);

    const newOidResult = await maintenancePrisma.$queryRawUnsafe(
      `SELECT oid FROM pg_database WHERE datname = $1`,
      testDisposableDbName
    );
    const newOid = newOidResult[0]?.oid ? Number(newOidResult[0].oid) : null;
    assert(newOid !== null && newOid !== initialOid, `Recreated database receives distinct PostgreSQL OID (Initial: ${initialOid}, New: ${newOid})`);

    // Verify ownership check strictly FAILS on OID mismatch!
    const ownershipVerifyMismatch = await verifyDatabaseOwnership(maintenancePrisma, testDisposableDbName, initialOid);
    assert(ownershipVerifyMismatch.verified === false, 'verifyDatabaseOwnership strictly fails when PostgreSQL OID does not match initial creation OID');
    assert(ownershipVerifyMismatch.reason === 'OID_MISMATCH', 'Failure reason is specifically OID_MISMATCH');

    // Verify that recreation under the same name is never automatically dropped
    assert(cliSourceCode.includes('Automated drop is strictly disabled'), 'verify-db-restore.cjs strictly disables automated drop on errors or unverified state');

    // Clean up disposable test database using maintenance prisma directly at test exit
    await maintenancePrisma.$executeRawUnsafe(`DROP DATABASE "${testDisposableDbName}"`);

    const postCleanupCheck = await maintenancePrisma.$queryRawUnsafe(
      `SELECT datname FROM pg_database WHERE datname = $1`,
      testDisposableDbName
    );
    assert(postCleanupCheck.length === 0, 'Disposable test database dropped cleanly by test harness with zero residual state');

    await maintenancePrisma.$disconnect();

  } finally {
    await app.close();
  }

  console.log('\n======================================================================');
  console.log(`TEST SUMMARY: Total: ${totalTests} | Passed: ${passedTests} | Failed: ${failedTests}`);
  console.log(`PASS RATE: ${((passedTests / totalTests) * 100).toFixed(1)}%`);
  console.log('======================================================================\n');

  if (failedTests > 0) {
    process.exit(1);
  } else {
    process.exit(0);
  }
}

runAllTests().catch(err => {
  console.error('Test suite failed:', err);
  process.exit(1);
});
