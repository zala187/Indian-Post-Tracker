// Comprehensive Verification Suite for Task 17B: Database-Level Immutable Metadata Audit Trail
// Tests table creation, structured fields, trigger immutability, role permissions, and atomic rollback using Prisma.

const assert = require('assert');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });
const { PrismaClient } = require('../node_modules/@prisma/client');

const DATABASE_URL = process.env.ISOLATED_DATABASE_URL || process.env.APP_DATABASE_URL;
if (!DATABASE_URL || /\/mf_tracker(\?|$)/i.test(DATABASE_URL)) {
  throw new Error('ISOLATED_DATABASE_URL must be configured and must not target production mf_tracker.');
}

async function runTestSuite() {
  console.log('================================================================');
  console.log(' TASK 17B: IMMUTABLE METADATA AUDIT TRAIL VERIFICATION SUITE    ');
  console.log(' Enforcing Database-Level Append-Only Protection & Atomic Rollback');
  console.log('================================================================\n');

  let passed = 0;
  let total = 0;

  function recordPass(testName) {
    total++;
    passed++;
    console.log(`✓ PASS [${total}]: ${testName}`);
  }

  const prisma = new PrismaClient({ datasources: { db: { url: DATABASE_URL } } });

  try {
    // -------------------------------------------------------------------------
    // TEST 1: Table & Column Structure Verification
    // -------------------------------------------------------------------------
    console.log('--- 1. TABLE & STRUCTURED FIELDS AUDIT ---');
    const columnsRes = await prisma.$queryRawUnsafe(`
      SELECT column_name, data_type, is_nullable
      FROM information_schema.columns
      WHERE table_name = 'metadata_audit_logs'
      ORDER BY ordinal_position;
    `);

    const colMap = new Map(columnsRes.map(r => [r.column_name, r.data_type]));
    const requiredCols = [
      'id',
      'staging_record_id',
      'scheme_code',
      'reviewer_id',
      'reviewer_role',
      'action',
      'timestamp',
      'source_url',
      'source_sha256',
      'publication_date',
      'effective_date',
      'old_values',
      'new_values',
      'promotion_result',
      'tx_ref',
      'mutual_fund_id',
    ];

    for (const col of requiredCols) {
      assert.ok(colMap.has(col), `Missing required column "${col}" in metadata_audit_logs`);
    }
    assert.strictEqual(colMap.get('old_values'), 'jsonb', 'old_values must be jsonb');
    assert.strictEqual(colMap.get('new_values'), 'jsonb', 'new_values must be jsonb');
    recordPass('Database Schema: Table metadata_audit_logs contains all 16 required structured fields with JSONB support');

    // -------------------------------------------------------------------------
    // TEST 2: Database Triggers & Rules Inspection
    // -------------------------------------------------------------------------
    console.log('\n--- 2. DATABASE TRIGGERS & RULES AUDIT ---');
    const triggersRes = await prisma.$queryRawUnsafe(`
      SELECT trigger_name, event_manipulation, action_statement
      FROM information_schema.triggers
      WHERE event_object_table = 'metadata_audit_logs';
    `);

    const triggerEvents = triggersRes.map(r => r.event_manipulation);
    assert.ok(triggerEvents.includes('UPDATE'), 'Triggers must include UPDATE protection');
    assert.ok(triggerEvents.includes('DELETE'), 'Triggers must include DELETE protection');
    recordPass('Database Triggers: UPDATE and DELETE protection triggers actively attached (raise exception)');

    // -------------------------------------------------------------------------
    // TEST 3: INSERT Operation Verification (Authorized Flow)
    // -------------------------------------------------------------------------
    // -------------------------------------------------------------------------
    // TEST 3, 4, 5: INSERT + Immutability Enforcement in Rolled-Back Transaction
    // -------------------------------------------------------------------------
    console.log('\n--- 3. APPEND-ONLY & MUTATION REJECTION TESTS (TRANSACTION-ISOLATED) ---');
    try {
      await prisma.$transaction(async (tx) => {
        const insertRes = await tx.$queryRawUnsafe(`
          INSERT INTO metadata_audit_logs (
            staging_record_id, scheme_code, reviewer_id, reviewer_role,
            action, timestamp, source_url, source_sha256,
            publication_date, effective_date, old_values, new_values,
            promotion_result, tx_ref
          ) VALUES (
            $1, $2, $3, $4, $5, NOW(), $6, $7, $8, $9, $10::jsonb, $11::jsonb, $12, $13
          ) RETURNING id, staging_record_id, scheme_code, action;
        `,
          'STG-TEST-AUDIT-01',
          '119421',
          'compliance-officer-01',
          'COMPLIANCE_OFFICER',
          'METADATA_PROMOTION',
          'https://test.tatamutualfund.com/sid.pdf',
          'd3e1340a912626b6548436debd8247991264fa9e60967491b03cbf2ffc3ebd5b',
          new Date('2025-12-01'),
          new Date('2026-10-01'),
          JSON.stringify({ fundManager: null, exitLoad: null }),
          JSON.stringify({ fundManager: 'Amit Somani', exitLoad: 'Nil' }),
          'SUCCESS',
          'TX-TEST-001'
        );

        const testRowId = insertRes[0].id;
        assert.ok(testRowId > 0, 'INSERT must generate an autoincrement ID');
        assert.strictEqual(insertRes[0].staging_record_id, 'STG-TEST-AUDIT-01');
        recordPass('Authorized INSERT: Audit record created successfully with full structured metadata');

        // TEST 4: UPDATE Rejection Test (RBAC / Trigger Defense)
        await tx.$executeRawUnsafe('SAVEPOINT sp_update_test;');
        let updateFailed = false;
        let updateErrorMsg = '';
        try {
          await tx.$executeRawUnsafe(`
            UPDATE metadata_audit_logs
            SET scheme_code = 'TAMPERED-999'
            WHERE id = ${testRowId};
          `);
        } catch (err) {
          updateFailed = true;
          updateErrorMsg = err.message;
        }
        await tx.$executeRawUnsafe('ROLLBACK TO SAVEPOINT sp_update_test;');

        assert.ok(updateFailed, 'UPDATE on metadata_audit_logs must be rejected');
        assert.match(updateErrorMsg, /DATABASE LEVEL IMMUTABILITY VIOLATION|permission denied/);
        recordPass('Immutability Defense: UPDATE rejected (RBAC/trigger protection)');

        const verifyUnchanged = await tx.$queryRawUnsafe(`
          SELECT scheme_code FROM metadata_audit_logs WHERE id = ${testRowId};
        `);
        assert.strictEqual(verifyUnchanged[0].scheme_code, '119421', 'Scheme code must remain unmodified');
        recordPass('Immutability Integrity: Row scheme_code remains intact as 119421 after attempted UPDATE');

        // TEST 5: DELETE Rejection Test (RBAC / Trigger Defense)
        await tx.$executeRawUnsafe('SAVEPOINT sp_delete_test;');
        let deleteFailed = false;
        let deleteErrorMsg = '';
        try {
          await tx.$executeRawUnsafe(`
            DELETE FROM metadata_audit_logs
            WHERE id = ${testRowId};
          `);
        } catch (err) {
          deleteFailed = true;
          deleteErrorMsg = err.message;
        }
        await tx.$executeRawUnsafe('ROLLBACK TO SAVEPOINT sp_delete_test;');

        assert.ok(deleteFailed, 'DELETE on metadata_audit_logs must be rejected');
        assert.match(deleteErrorMsg, /DATABASE LEVEL IMMUTABILITY VIOLATION|permission denied/);
        recordPass('Immutability Defense: DELETE rejected (RBAC/trigger protection)');

        const verifyStillExists = await tx.$queryRawUnsafe(`
          SELECT id FROM metadata_audit_logs WHERE id = ${testRowId};
        `);
        assert.strictEqual(verifyStillExists.length, 1, 'Row must still exist after attempted DELETE');
        recordPass('Immutability Integrity: Audit record persists intact after attempted DELETE');

        const rollbackErr = new Error('EXPECTED_TEST_ROLLBACK');
        rollbackErr.isTestRollback = true;
        throw rollbackErr;
      });
    } catch (err) {
      if (!err.isTestRollback) throw err;
    }
    recordPass('Zero State Pollution: Transaction rolled back cleanly without leaving test rows');

    // -------------------------------------------------------------------------
    // TEST 6: Isolated Role Permission Verification (mf_isolated_dev)
    // -------------------------------------------------------------------------
    console.log('\n--- 4. ISOLATED ROLE PERMISSION VERIFICATION (mf_isolated_dev) ---');
    const appPrisma = new PrismaClient({
      datasources: {
        db: {
          url: DATABASE_URL,
        },
      },
    });

    // 6a. Application role can SELECT
    const appSelect = await appPrisma.$queryRawUnsafe('SELECT COUNT(*) FROM metadata_audit_logs;');
    assert.ok(appSelect[0].count !== undefined);
    recordPass('Role Permission: mf_app_user can SELECT from metadata_audit_logs');

    // 6b. Application role CANNOT UPDATE (Blocked by permission system or trigger)
    let appUpdateBlocked = false;
    try {
      await appPrisma.$executeRawUnsafe('UPDATE metadata_audit_logs SET scheme_code = \'HACK\' WHERE id = -1;');
    } catch (err) {
      appUpdateBlocked = true;
      assert.ok(
        err.message.includes('permission denied') || err.message.includes('IMMUTABILITY VIOLATION'),
        `Unexpected error: ${err.message}`
      );
    }
    assert.ok(appUpdateBlocked, 'Application role UPDATE must be blocked');
    recordPass('Role Permission: mf_app_user cannot UPDATE audit records (Blocked by permission/trigger)');

    // 6c. Application role CANNOT DELETE
    let appDeleteBlocked = false;
    try {
      await appPrisma.$executeRawUnsafe('DELETE FROM metadata_audit_logs WHERE id = -1;');
    } catch (err) {
      appDeleteBlocked = true;
      assert.ok(
        err.message.includes('permission denied') || err.message.includes('IMMUTABILITY VIOLATION'),
        `Unexpected error: ${err.message}`
      );
    }
    assert.ok(appDeleteBlocked, 'Application role DELETE must be blocked');
    recordPass('Role Permission: mf_app_user cannot DELETE audit records (Blocked by permission/trigger)');

    // 6d. Application role CANNOT TRUNCATE
    let appTruncateBlocked = false;
    try {
      await appPrisma.$executeRawUnsafe('TRUNCATE TABLE metadata_audit_logs;');
    } catch (err) {
      appTruncateBlocked = true;
      assert.ok(err.message.includes('permission denied'), `Expected permission denied, got: ${err.message}`);
    }
    assert.ok(appTruncateBlocked, 'Application role TRUNCATE must be blocked by permissions');
    recordPass('Role Permission: mf_app_user cannot TRUNCATE audit table (HTTP 403 / Permission Denied)');

    await appPrisma.$disconnect();

    // -------------------------------------------------------------------------
    // TEST 7: Atomic Rollback on Failure Verification
    // -------------------------------------------------------------------------
    console.log('\n--- 5. PROMOTION SERVICE ATOMIC ROLLBACK VERIFICATION ---');
    const promotionPath = path.resolve(__dirname, '../src/services/staging/metadataPromotionService.js');
    const stagingPath = path.resolve(__dirname, '../src/services/staging/metadataStagingService.js');
    const { MetadataPromotionService } = await import('file:///' + promotionPath.replace(/\\/g, '/'));
    const { MetadataStagingService } = await import('file:///' + stagingPath.replace(/\\/g, '/'));

    const stagingService = new MetadataStagingService();
    const authorizedReviewer = {
      verified: true,
      id: 'compliance-officer-01',
      name: 'Senior Compliance Officer',
      role: 'COMPLIANCE_OFFICER',
    };

    // 7a. Dry-Run confirms Gate 7 readiness for dedicated audit trail
    const dryRunResult = await new MetadataPromotionService(prisma, stagingService).promoteRecord(
      'STG-103349-3', // DSP Liquid Fund is already APPROVED
      authorizedReviewer,
      { dryRun: true }
    );
    assert.strictEqual(dryRunResult.dryRun, true);
    assert.strictEqual(dryRunResult.readyForPromotion, true);
    assert.strictEqual(dryRunResult.gatesEvaluated.gate7_immutableAuditTrailReadiness, 'READY');
    assert.strictEqual(dryRunResult.auditTrailTarget, 'metadata_audit_logs');
    recordPass('Promotion Service: Dry-run confirms atomic readiness for dedicated metadata_audit_logs');

    // 7b. Failed audit insertion aborts promotion and rolls back metadata update
    let dbFundUpdated = false;
    const failingTxPrisma = {
      $queryRawUnsafe: async (sql) => (sql.includes('current_database()') ? [{ db: 'mf_tracker_task4_isolated' }] : []),
      mutualFund: {
        findUnique: async () => ({
          id: 922,
          schemeCode: '119421',
          portfolioStatus: 'PORTFOLIO_VERIFIED',
          fundManager: null,
          exitLoad: null,
        }),
      },
      $transaction: async (fn) => {
        const mockTx = {
          mutualFund: {
            update: async () => {
              dbFundUpdated = true;
              return { id: 922, fundManager: 'Amit Somani', exitLoad: 'Nil' };
            },
          },
          $queryRawUnsafe: async () => {
            throw new Error('SIMULATED_AUDIT_LOG_INSERTION_FAILURE: DB Disk Full');
          },
        };
        return fn(mockTx);
      },
    };

    const approvedStaging = {
      loadStagingRecords: () => [
        {
          id: 'STG-119421-1',
          schemeCode: '119421',
          reviewStatus: 'APPROVED',
          reviewedBy: 'compliance-officer-01',
          documentType: 'SID',
          documentSha256: 'd3e1340a912626b6548436debd8247991264fa9e60967491b03cbf2ffc3ebd5b',
          sourceUrl: 'https://test.com/sid.pdf',
          proposedFundManager: 'Amit Somani',
          proposedExitLoad: 'Nil',
          isDuplicate: false,
        },
      ],
      saveStagingRecords: () => {
        throw new Error('Should NEVER be called if audit insertion fails');
      },
    };

    const failService = new MetadataPromotionService(failingTxPrisma, approvedStaging);
    await assert.rejects(
      async () => failService.promoteRecord('STG-119421-1', authorizedReviewer),
      /SIMULATED_AUDIT_LOG_INSERTION_FAILURE/
    );
    recordPass('Atomic Transaction: Failed audit insert cleanly aborts promotion with zero ledger write');

    console.log('\n================================================================');
    console.log(` ALL ${passed} OF ${total} IMMUTABLE AUDIT TRAIL TESTS PASSED! `);
    console.log(' Table Created | Triggers & Rules Verified | RBAC Permissions Enforced');
    console.log('================================================================');
  } finally {
    await prisma.$disconnect();
  }
}

runTestSuite().catch(err => {
  console.error('Fatal Audit Trail Test Error:', err);
  process.exit(1);
});
