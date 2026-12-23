import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  appendDurableJsonl,
  readDurableJsonl,
  appendLedgerIdempotent,
  assertConditionalPrecondition,
  findUnresolvedWalIntents,
  decimalEq,
} from '../src/services/promotion/durableWalLedger.js';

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

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'wal-safety-test-'));
const walPath = path.join(tmpDir, 'nested', 'wal.jsonl');
const ledgerPath = path.join(tmpDir, 'nested', 'ledger.jsonl');

try {
  test('1. appendDurableJsonl creates parent directories and persists with fsync', () => {
    appendDurableJsonl(walPath, { runId: 'r1', batchSeq: 1, table: 'fund_holdings', phase: 'PRE_BATCH_INTENT' });
    const rows = readDurableJsonl(walPath, { requiredFields: ['runId', 'phase'] });
    assert.equal(rows.length, 1);
    assert.equal(rows[0].phase, 'PRE_BATCH_INTENT');
  });

  test('2. readDurableJsonl tolerates trailing truncated line and rejects mid-file corruption', () => {
    const trunc = path.join(tmpDir, 'trunc.jsonl');
    fs.writeFileSync(trunc, '{"opId":"1","ok":true}\n{"opId":"2",', 'utf8');
    assert.equal(readDurableJsonl(trunc).length, 1);

    const midBad = path.join(tmpDir, 'midbad.jsonl');
    fs.writeFileSync(midBad, '{"opId":"1"}\n{corrupt\n{"opId":"2"}\n', 'utf8');
    assert.throws(() => readDurableJsonl(midBad), /CORRUPT_JSONL_RECORD/);
  });

  test('3. appendLedgerIdempotent prevents duplicate opId entries on replay', () => {
    const r1 = appendLedgerIdempotent(ledgerPath, { opId: 'op-1', entityKey: '109472', after: 'VERIFIED' });
    const r2 = appendLedgerIdempotent(ledgerPath, { opId: 'op-1', entityKey: '109472', after: 'VERIFIED' });
    assert.equal(r1.appended, true);
    assert.equal(r2.duplicate, true);
    assert.equal(readDurableJsonl(ledgerPath).length, 1);
  });

  test('4. assertConditionalPrecondition aborts on mismatch and supports decimal-safe comparison', () => {
    assert.doesNotThrow(() =>
      assertConditionalPrecondition({ opId: 'op-2', entityKey: '118632', field: 'aum_crores', expected: '100.50', observed: '100.5000', numeric: true })
    );
    assert.equal(decimalEq('-0.00', '0'), true);
    assert.throws(
      () => assertConditionalPrecondition({ opId: 'op-3', entityKey: '118632', field: 'benchmark', expected: 'OLD', observed: 'MODIFIED' }),
      /CONDITIONAL_WRITE_ABORT/
    );
  });

  test('5. findUnresolvedWalIntents never treats incomplete batch as committed', () => {
    appendDurableJsonl(walPath, { runId: 'r1', batchSeq: 2, table: 'securities', phase: 'PRE_BATCH_INTENT' });
    appendDurableJsonl(walPath, { runId: 'r1', batchSeq: 2, table: 'securities', phase: 'BATCH_COMMITTED_AND_LOGGED' });
    const unresolved = findUnresolvedWalIntents(walPath, 'r1');
    assert.equal(unresolved.length, 1);
    assert.equal(unresolved[0].batchSeq, 1);
  });

  test('6. Rejects invalid non-object WAL records, missing opId, and incomplete required fields', () => {
    assert.throws(() => appendDurableJsonl(walPath, 'not-an-object'), /WAL_INVALID_RECORD/);
    assert.throws(() => appendLedgerIdempotent(ledgerPath, { entityKey: '109472' }), /LEDGER_MISSING_OP_ID/);
    const incomplete = path.join(tmpDir, 'incomplete.jsonl');
    fs.writeFileSync(incomplete, '{"opId":"ok-1"}\n', 'utf8');
    assert.throws(() => readDurableJsonl(incomplete, { requiredFields: ['opId', 'phase'] }), /INCOMPLETE_JSONL_RECORD/);
  });

  test('7. Idempotent replay across multiple entries never duplicates an operation', () => {
    const replayPath = path.join(tmpDir, 'replay.jsonl');
    const ops = [
      { opId: 'r-1', entityKey: '118741' },
      { opId: 'r-2', entityKey: '118632' },
      { opId: 'r-1', entityKey: '118741' },
    ];
    const results = ops.map((o) => appendLedgerIdempotent(replayPath, o));
    assert.equal(results.filter((r) => r.appended).length, 2);
    assert.equal(results.filter((r) => r.duplicate).length, 1);
    assert.equal(readDurableJsonl(replayPath).length, 2);
  });

  test('8. fsyncSync failure propagates error loudly without silently succeeding', () => {
    const origFsync = fs.fsyncSync;
    fs.fsyncSync = () => {
      throw new Error('EIO: simulated fsync failure');
    };
    try {
      assert.throws(
        () => appendDurableJsonl(path.join(tmpDir, 'fsync_fail.jsonl'), { opId: 'f-1' }),
        /EIO: simulated fsync failure/
      );
    } finally {
      fs.fsyncSync = origFsync;
    }
  });

  test('9. Interrupted write recovery never applies an operation twice', () => {
    const recLedger = path.join(tmpDir, 'rec_ledger.jsonl');
    const state = { appliedCount: 0, status: 'PORTFOLIO_UNAVAILABLE' };
    const op = { opId: 'apply-1', entityKey: '109472', expected: 'PORTFOLIO_UNAVAILABLE', after: 'PORTFOLIO_VERIFIED' };

    // First attempt applies and persists to durable ledger
    const first = appendLedgerIdempotent(recLedger, op);
    if (first.appended) {
      assertConditionalPrecondition({ opId: op.opId, entityKey: op.entityKey, field: 'portfolio_status', expected: op.expected, observed: state.status });
      state.status = op.after;
      state.appliedCount++;
    }
    // Simulated restart replays same opId -> skipped idempotently, never applied twice
    const replay = appendLedgerIdempotent(recLedger, op);
    if (replay.appended) {
      state.appliedCount++;
    }
    assert.equal(replay.duplicate, true);
    assert.equal(state.appliedCount, 1);
    assert.equal(state.status, 'PORTFOLIO_VERIFIED');
  });
} finally {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}

console.log(`\nSummary: ${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);
