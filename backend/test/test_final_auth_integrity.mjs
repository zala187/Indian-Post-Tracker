import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { verifyDbaApprovalObject } from '../data/evidence-notion5/verify_dba_approval.mjs';

let passed = 0;
let failed = 0;

function test(name, fn) {
  try {
    fn();
    console.log(`PASS: ${name}`);
    passed++;
  } catch (err) {
    console.error(`FAIL: ${name} -> ${err.message}`);
    failed++;
  }
}

const HMAC_KEY = 'unit-test-dba-hmac-key';
const MIG = '20261206120000_reconcile_audit_fk_status_not_null_and_grants';
const SHA = '5399c27f801af9d0f516258fe0d21a7fbd171b5581b4ba0b9d0a61fb8dfaff7e';
const DB = 'mf_tracker';

function sign(rec, key = HMAC_KEY) {
  const canonical = [
    rec.approvalRef,
    rec.approvedByDba,
    rec.migrationName,
    rec.migrationSha256.toLowerCase(),
    rec.targetDatabase,
    rec.expiresAt,
  ].join('|');
  return { ...rec, signature: crypto.createHmac('sha256', key).update(canonical).digest('hex') };
}

const baseRec = {
  approvalRef: 'CHG-TEST-001',
  approvedByDba: 'Test DBA',
  migrationName: MIG,
  migrationSha256: SHA,
  targetDatabase: DB,
  expiresAt: new Date(Date.now() + 3600_000).toISOString(),
};

test('1. Rejects missing DBA_APPROVAL_HMAC_KEY', () => {
  const r = verifyDbaApprovalObject(sign(baseRec), { expectedMigration: MIG, expectedSha256: SHA, expectedDb: DB, hmacKey: '' });
  assert.equal(r.valid, false);
  assert.equal(r.reason, 'DBA_APPROVAL_HMAC_KEY_NOT_CONFIGURED');
});

test('2. Rejects mismatched migration name, SHA-256, and target database', () => {
  assert.equal(verifyDbaApprovalObject(sign({ ...baseRec, migrationName: 'other' }), { expectedMigration: MIG, expectedSha256: SHA, expectedDb: DB, hmacKey: HMAC_KEY }).reason, 'MIGRATION_NAME_MISMATCH');
  assert.equal(verifyDbaApprovalObject(sign({ ...baseRec, migrationSha256: '0'.repeat(64) }), { expectedMigration: MIG, expectedSha256: SHA, expectedDb: DB, hmacKey: HMAC_KEY }).reason, 'MIGRATION_SHA256_MISMATCH');
  assert.equal(verifyDbaApprovalObject(sign({ ...baseRec, targetDatabase: 'other_db' }), { expectedMigration: MIG, expectedSha256: SHA, expectedDb: DB, hmacKey: HMAC_KEY }).reason, 'TARGET_DATABASE_MISMATCH');
});

test('3. Rejects expired approval record', () => {
  const exp = sign({ ...baseRec, expiresAt: new Date(Date.now() - 60_000).toISOString() });
  assert.equal(verifyDbaApprovalObject(exp, { expectedMigration: MIG, expectedSha256: SHA, expectedDb: DB, hmacKey: HMAC_KEY }).reason, 'APPROVAL_EXPIRED');
});

test('4. Rejects tampered signature', () => {
  const bad = sign(baseRec);
  bad.approvalRef = 'CHG-TAMPERED';
  assert.equal(verifyDbaApprovalObject(bad, { expectedMigration: MIG, expectedSha256: SHA, expectedDb: DB, hmacKey: HMAC_KEY }).reason, 'INVALID_SIGNATURE');
});

test('5. Accepts validly signed, unexpired, migration+SHA+DB bound approval', () => {
  const ok = verifyDbaApprovalObject(sign(baseRec), { expectedMigration: MIG, expectedSha256: SHA, expectedDb: DB, hmacKey: HMAC_KEY });
  assert.equal(ok.valid, true);
  assert.equal(ok.approvalRef, 'CHG-TEST-001');
});

console.log(`\nSummary: ${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);
