// Durable Audit Ledger, WAL & Recovery Safety Utility
// Implements fsync-backed JSONL append, truncated trailing-line tolerance,
// mid-file corruption detection, idempotent replay/recovery, and conditional write guards.

import fs from 'fs';
import path from 'path';

/**
 * Append a single validated record to a durable JSONL WAL or ledger file with fsync.
 * Automatically creates parent directories if missing.
 */
export function appendDurableJsonl(filePath, record) {
  if (!record || typeof record !== 'object' || Array.isArray(record)) {
    throw new Error('WAL_INVALID_RECORD: record must be a non-null plain object');
  }
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  const line = JSON.stringify(record) + '\n';
  const fd = fs.openSync(filePath, 'a');
  try {
    fs.writeSync(fd, line, null, 'utf8');
    fs.fsyncSync(fd);
  } finally {
    fs.closeSync(fd);
  }
}

/**
 * Read JSONL records safely.
 * Tolerates a truncated/malformed trailing line (crash mid-write), while throwing
 * on mid-file corruption so invalid/incomplete historical records are never silently skipped.
 */
export function readDurableJsonl(filePath, { allowTrailingTruncated = true, requiredFields = [] } = {}) {
  if (!fs.existsSync(filePath)) return [];
  const raw = fs.readFileSync(filePath, 'utf8');
  if (!raw.trim()) return [];
  const lines = raw.split(/\r?\n/).filter((l) => l.length > 0);
  const records = [];
  for (let i = 0; i < lines.length; i++) {
    let parsed;
    try {
      parsed = JSON.parse(lines[i]);
    } catch (err) {
      if (i === lines.length - 1 && allowTrailingTruncated) {
        continue;
      }
      throw new Error(`CORRUPT_JSONL_RECORD: file=${filePath} line=${i + 1}: ${err.message}`);
    }
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      throw new Error(`INVALID_JSONL_OBJECT: file=${filePath} line=${i + 1}`);
    }
    for (const f of requiredFields) {
      if (!(f in parsed) || parsed[f] === undefined || parsed[f] === '') {
        throw new Error(`INCOMPLETE_JSONL_RECORD: file=${filePath} line=${i + 1} missing=${f}`);
      }
    }
    records.push(parsed);
  }
  return records;
}

/**
 * Decimal-safe canonical equality without IEEE-754 float precision loss.
 */
export function decimalEq(a, b) {
  if (a === null || a === undefined) return b === null || b === undefined;
  if (b === null || b === undefined) return false;
  const norm = (val) => {
    let s = String(val).trim();
    if (!/^[+-]?\d+(\.\d+)?$/.test(s)) return s;
    const neg = s.startsWith('-');
    if (s.startsWith('+') || s.startsWith('-')) s = s.slice(1);
    let [intPart, fracPart = ''] = s.split('.');
    intPart = intPart.replace(/^0+(?=\d)/, '');
    fracPart = fracPart.replace(/0+$/, '');
    const joined = fracPart ? `${intPart}.${fracPart}` : intPart;
    if (joined === '0') return '0';
    return neg ? `-${joined}` : joined;
  };
  return norm(a) === norm(b);
}

/**
 * Apply a conditional write guard: aborts if the observed current value
 * does not match the expected precondition value.
 */
export function assertConditionalPrecondition({ opId, entityKey, field, expected, observed, numeric = false }) {
  const ok = numeric ? decimalEq(expected, observed) : (expected ?? null) === (observed ?? null);
  if (!ok) {
    throw new Error(
      `CONDITIONAL_WRITE_ABORT: opId=${opId} entity=${entityKey} field=${field} expected=${JSON.stringify(expected)} observed=${JSON.stringify(observed)}`
    );
  }
}

/**
 * Deduplicate ledger entries by stable opId so replay/recovery is strictly idempotent.
 */
export function appendLedgerIdempotent(ledgerPath, entry) {
  if (!entry.opId) {
    throw new Error('LEDGER_MISSING_OP_ID');
  }
  const existing = readDurableJsonl(ledgerPath);
  if (existing.some((e) => e.opId === entry.opId)) {
    return { appended: false, duplicate: true };
  }
  appendDurableJsonl(ledgerPath, entry);
  return { appended: true, duplicate: false };
}

/**
 * Inspect WAL intents vs finalized events and return unresolved incomplete batches.
 * Never marks an incomplete batch as committed.
 */
export function findUnresolvedWalIntents(walPath, runId) {
  const wal = readDurableJsonl(walPath).filter((e) => e.runId === runId);
  const finalized = new Set(
    wal
      .filter((e) => e.phase === 'BATCH_COMMITTED_AND_LOGGED' || e.phase === 'BATCH_FAILED_ROLLED_BACK')
      .map((e) => `${e.table}:${e.batchSeq}`)
  );
  return wal.filter((e) => e.phase === 'PRE_BATCH_INTENT' && !finalized.has(`${e.table}:${e.batchSeq}`));
}
