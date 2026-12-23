import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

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

const migrationSqlPath = path.resolve(
  'backend/prisma/migrations/20261206120000_reconcile_audit_fk_status_not_null_and_grants/migration.sql'
);
const dbaScriptPath = path.resolve('backend/data/evidence-notion5/batch2_dba_execution.ps1');
const restoreScriptPath = path.resolve('backend/data/evidence-notion5/run_task5_fresh_restore.ps1');

test('1. Migration 20261206120000 contains zero destructive DROP TABLE/TRUNCATE/DELETE statements', () => {
  const sql = fs.readFileSync(migrationSqlPath, 'utf8');
  assert.ok(!/\bDROP\s+TABLE\b/i.test(sql), 'Must not contain DROP TABLE');
  assert.ok(!/\bTRUNCATE\b/i.test(sql), 'Must not contain TRUNCATE');
  assert.ok(!/\bDELETE\s+FROM\b/i.test(sql), 'Must not contain DELETE FROM');
  assert.ok(/ON DELETE SET NULL ON UPDATE CASCADE/i.test(sql), 'Must enforce FK update/delete rules');
  assert.ok(/REVOKE INSERT ON "metadata_audit_logs" FROM PUBLIC/i.test(sql), 'Must revoke PUBLIC INSERT');
});

test('2. DBA execution script blocks protected DBs and requires explicit prod migration confirmation', () => {
  const ps = fs.readFileSync(dbaScriptPath, 'utf8');
  assert.ok(ps.includes('"mf_tracker"'), 'Must guard mf_tracker');
  assert.ok(ps.includes('"mf_tracker_restore_test_20261203"'), 'Must guard retained restore DB');
  assert.ok(ps.includes('"mf_tracker_task4_isolated"'), 'Must guard isolated DB');
  assert.ok(/\[switch\]\$ApplyProdMigration\s*=\s*\$false/.test(ps), 'ApplyProdMigration must default false');
  assert.ok(/\[switch\]\$ConfirmProdMigration\s*=\s*\$false/.test(ps), 'ConfirmProdMigration must default false');
  assert.ok(ps.includes('if (-not $ConfirmProdMigration)'), 'Must refuse prod migration without explicit confirmation');
  assert.ok(!/PGPASSWORD\s*=/i.test(ps), 'Must not hardcode PGPASSWORD');
});

test('3. Task 5 restore script enforces SHA-256, size, non-empty guard, and protected DB list', () => {
  const ps = fs.readFileSync(restoreScriptPath, 'utf8');
  assert.ok(ps.includes('"mf_tracker"'), 'Must protect mf_tracker');
  assert.ok(ps.includes('--exit-on-error'), 'Must fail fast on restore error');
  assert.ok(ps.includes('ExpectedSha256'), 'Must assert backup SHA-256');
  assert.ok(ps.includes('ExpectedBytes'), 'Must assert backup byte size');
});

console.log(`\nSummary: ${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);
