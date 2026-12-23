// Offline Signed Review Batch Import Service
// Verifies HMAC-SHA256 canonical signatures, reviewer identity, issuedAt/expiresAt bounds,
// durable replay protection, and statutory bucket/duplicate restrictions.
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { classifyReviewBucket } from '../../routes/adminMetadata.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const DEFAULT_REPLAY_LEDGER_PATH = path.resolve(
  __dirname,
  '../../../data/staging/offline_review_replay_ledger.json'
);

const MAX_CLOCK_SKEW_MS = 5 * 60 * 1000;
const MAX_PACKET_LIFETIME_MS = 7 * 24 * 60 * 60 * 1000;

export function buildCanonicalReviewPayload(packet) {
  const normalizedDecisions = (Array.isArray(packet.decisions) ? packet.decisions : []).map((d) => ({
    stagingId: String(d.stagingId || ''),
    decision: String(d.decision || ''),
    notes: String(d.notes || ''),
  }));
  return JSON.stringify({
    packetId: String(packet.packetId || ''),
    reviewerId: String(packet.reviewerId || ''),
    issuedAt: String(packet.issuedAt || ''),
    expiresAt: String(packet.expiresAt || ''),
    decisions: normalizedDecisions,
  });
}

export function signOfflineReviewPacket(packet, secretKey) {
  if (typeof secretKey !== 'string' || !secretKey.trim()) {
    const err = new Error('Dedicated COMPLIANCE_HMAC_SECRET is required to sign offline review packets. Failing closed.');
    err.code = 'HMAC_SECRET_NOT_CONFIGURED';
    throw err;
  }
  const canonical = buildCanonicalReviewPayload(packet);
  return crypto.createHmac('sha256', secretKey).update(canonical).digest('hex');
}

function isPidAlive(pid) {
  if (!Number.isInteger(pid) || pid <= 0) return false;
  try {
    process.kill(pid, 0);
    return true;
  } catch (err) {
    return err.code !== 'ESRCH';
  }
}

function withAtomicLock(lockPath, fn) {
  fs.mkdirSync(path.dirname(lockPath), { recursive: true });
  const deadline = Date.now() + 10000;
  let fd;
  while (fd === undefined) {
    try {
      fd = fs.openSync(lockPath, 'wx');
      fs.writeFileSync(fd, JSON.stringify({ pid: process.pid, createdAt: new Date().toISOString() }), 'utf8');
      fs.fsyncSync(fd);
    } catch (err) {
      if (err.code !== 'EEXIST') throw err;
      try {
        const meta = JSON.parse(fs.readFileSync(lockPath, 'utf8'));
        if (!isPidAlive(meta.pid)) {
          fs.unlinkSync(lockPath);
          continue;
        }
      } catch (readErr) {
        if (readErr.code === 'ENOENT') continue;
      }
      if (Date.now() > deadline) {
        const timeoutErr = new Error('Timed out waiting for offline review replay lock.');
        timeoutErr.code = 'OFFLINE_REVIEW_LOCK_TIMEOUT';
        throw timeoutErr;
      }
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 25);
    }
  }
  try {
    return fn();
  } finally {
    try {
      fs.closeSync(fd);
    } finally {
      try {
        fs.unlinkSync(lockPath);
      } catch (unlinkErr) {
        if (unlinkErr.code !== 'ENOENT') throw unlinkErr;
      }
    }
  }
}

function loadReplayLedger(ledgerPath) {
  if (!fs.existsSync(ledgerPath)) return [];
  const raw = fs.readFileSync(ledgerPath, 'utf8');
  if (!raw.trim()) return [];
  const parsed = JSON.parse(raw);
  if (!Array.isArray(parsed)) {
    throw new Error('Offline review replay ledger must be a JSON array.');
  }
  return parsed;
}

function persistReplayLedgerAtomic(ledgerPath, entries) {
  fs.mkdirSync(path.dirname(ledgerPath), { recursive: true });
  const tmpPath = `${ledgerPath}.${process.pid}.${Date.now()}.tmp`;
  const fd = fs.openSync(tmpPath, 'wx');
  try {
    fs.writeFileSync(fd, JSON.stringify(entries, null, 2) + '\n', 'utf8');
    fs.fsyncSync(fd);
  } finally {
    fs.closeSync(fd);
  }
  fs.renameSync(tmpPath, ledgerPath);
}

export class OfflineReviewImportService {
  constructor(stagingService, { replayLedgerPath = DEFAULT_REPLAY_LEDGER_PATH } = {}) {
    this.stagingService = stagingService;
    this.replayLedgerPath = replayLedgerPath;
  }

  importSignedPacket(packet, authenticatedUser, { now = new Date() } = {}) {
    const signingKey = process.env.COMPLIANCE_HMAC_SECRET;
    if (!signingKey || signingKey.trim() === '') {
      const err = new Error('COMPLIANCE_HMAC_SECRET is not configured for offline packet verification. Failing closed.');
      err.code = 'HMAC_SECRET_NOT_CONFIGURED';
      throw err;
    }

    if (!authenticatedUser || authenticatedUser.verified !== true) {
      const err = new Error('Authenticated COMPLIANCE_OFFICER context is required.');
      err.code = 'UNAUTHORIZED_REVIEWER';
      throw err;
    }

    if (!packet || typeof packet !== 'object') {
      const err = new Error('Offline review packet must be a JSON object.');
      err.code = 'INVALID_PACKET';
      throw err;
    }

    const { packetId, reviewerId, issuedAt, expiresAt, hmacSignature, decisions } = packet;
    if (!packetId || typeof packetId !== 'string' || !packetId.trim()) {
      const err = new Error('packetId is required.');
      err.code = 'MISSING_PACKET_ID';
      throw err;
    }

    if (!reviewerId || typeof reviewerId !== 'string' || !reviewerId.trim()) {
      const err = new Error('reviewerId is required.');
      err.code = 'MISSING_REVIEWER_ID';
      throw err;
    }

    const configuredOfficerId = process.env.COMPLIANCE_OFFICER_ID;
    if (configuredOfficerId && reviewerId.trim() !== configuredOfficerId.trim()) {
      const err = new Error(`Packet reviewerId "${reviewerId}" does not match configured COMPLIANCE_OFFICER_ID.`);
      err.code = 'REVIEWER_ID_MISMATCH';
      throw err;
    }

    if (reviewerId.trim() !== authenticatedUser.id) {
      const err = new Error(`Packet reviewerId "${reviewerId}" does not match authenticated reviewer "${authenticatedUser.id}".`);
      err.code = 'REVIEWER_ID_MISMATCH';
      throw err;
    }

    const issuedMs = Date.parse(issuedAt);
    const expiresMs = Date.parse(expiresAt);
    if (!issuedAt || !Number.isFinite(issuedMs)) {
      const err = new Error('Valid ISO-8601 issuedAt timestamp is required.');
      err.code = 'INVALID_ISSUED_AT';
      throw err;
    }
    if (!expiresAt || !Number.isFinite(expiresMs)) {
      const err = new Error('Valid ISO-8601 expiresAt timestamp is required.');
      err.code = 'INVALID_EXPIRES_AT';
      throw err;
    }

    const nowMs = now.getTime();
    if (issuedMs > nowMs + MAX_CLOCK_SKEW_MS) {
      const err = new Error('Packet issuedAt is in the future beyond allowed clock skew.');
      err.code = 'FUTURE_ISSUED_PACKET';
      throw err;
    }
    if (expiresMs <= nowMs) {
      const err = new Error('Offline review packet has expired.');
      err.code = 'PACKET_EXPIRED';
      throw err;
    }
    if (expiresMs - issuedMs > MAX_PACKET_LIFETIME_MS || expiresMs <= issuedMs) {
      const err = new Error('Packet lifetime exceeds maximum allowed duration or expires before issuedAt.');
      err.code = 'INVALID_PACKET_LIFETIME';
      throw err;
    }

    if (!hmacSignature || typeof hmacSignature !== 'string' || !/^[a-f0-9]{64}$/i.test(hmacSignature)) {
      const err = new Error('Valid 64-hex hmacSignature is required.');
      err.code = 'INVALID_HMAC_SIGNATURE';
      throw err;
    }

    const expectedSig = signOfflineReviewPacket(packet, signingKey);
    const actualBuf = Buffer.from(hmacSignature.toLowerCase(), 'utf8');
    const expectedBuf = Buffer.from(expectedSig.toLowerCase(), 'utf8');
    if (actualBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(actualBuf, expectedBuf)) {
      const err = new Error('HMAC-SHA256 signature verification failed.');
      err.code = 'INVALID_HMAC_SIGNATURE';
      throw err;
    }

    if (!Array.isArray(decisions) || decisions.length === 0) {
      const err = new Error('Packet must include a non-empty decisions array.');
      err.code = 'EMPTY_DECISIONS';
      throw err;
    }

    const lockPath = `${this.replayLedgerPath}.lock`;
    return withAtomicLock(lockPath, () => {
      const replayLedger = loadReplayLedger(this.replayLedgerPath);
      if (replayLedger.some((e) => e.packetId === packetId)) {
        const err = new Error(`Packet "${packetId}" has already been processed (replay rejected).`);
        err.code = 'PACKET_REPLAY_REJECTED';
        throw err;
      }

      const stagingRecords = this.stagingService.loadStagingRecords();
      const seenIds = new Set();
      for (const item of decisions) {
        if (!item?.stagingId || !/^STG-\d+-\d+$/.test(item.stagingId)) {
          const err = new Error(`Invalid stagingId "${item?.stagingId}" in packet.`);
          err.code = 'INVALID_ID_FORMAT';
          throw err;
        }
        if (seenIds.has(item.stagingId)) {
          const err = new Error(`Duplicate stagingId "${item.stagingId}" within packet.`);
          err.code = 'DUPLICATE_DECISION_IN_PACKET';
          throw err;
        }
        seenIds.add(item.stagingId);

        if (!['APPROVED', 'REJECTED', 'HOLD'].includes(item.decision)) {
          const err = new Error(`Invalid decision "${item.decision}" for ${item.stagingId}. Must be APPROVED, REJECTED, or HOLD.`);
          err.code = 'INVALID_DECISION';
          throw err;
        }

        if (item.decision === 'REJECTED' && (!item.notes || !String(item.notes).trim())) {
          const err = new Error(`Rejection notes are required for ${item.stagingId}.`);
          err.code = 'REJECTION_REASON_REQUIRED';
          throw err;
        }

        if (item.decision === 'HOLD' && (!item.notes || !String(item.notes).trim())) {
          const err = new Error(`Hold reason/notes are required for ${item.stagingId}.`);
          err.code = 'HOLD_REASON_REQUIRED';
          throw err;
        }

        const existing = stagingRecords.find((r) => r.id === item.stagingId);
        if (!existing) {
          const err = new Error(`Staging record "${item.stagingId}" not found.`);
          err.code = 'RECORD_NOT_FOUND';
          throw err;
        }
        if (existing.reviewStatus !== 'PENDING_APPROVAL') {
          const err = new Error(`Record "${item.stagingId}" is already in status "${existing.reviewStatus}" and cannot be overwritten.`);
          err.code = 'ALREADY_DECIDED';
          throw err;
        }
        if (existing.isDuplicate) {
          const err = new Error(`Duplicate record "${item.stagingId}" cannot be decided.`);
          err.code = 'CANNOT_APPROVE_DUPLICATE';
          throw err;
        }
        if (item.decision === 'APPROVED') {
          const bucket = classifyReviewBucket(existing);
          if (bucket.bucket === 'HOLD_SOURCE_CONFLICT' || bucket.bucket === 'REJECT_MISMATCH_DETECTED') {
            const err = new Error(`Record "${item.stagingId}" is classified as ${bucket.bucket} and cannot be approved.`);
            err.code = 'CANNOT_APPROVE_CONFLICT_OR_MISMATCH';
            throw err;
          }
        }
      }

      // Reserve packetId in replay ledger before mutating staging records
      const ledgerEntry = {
        packetId,
        reviewerId: authenticatedUser.id,
        issuedAt,
        expiresAt,
        processedAt: now.toISOString(),
        decisionCount: decisions.length,
        status: 'COMPLETED',
      };
      replayLedger.push(ledgerEntry);
      persistReplayLedgerAtomic(this.replayLedgerPath, replayLedger);

      const applied = [];
      for (const item of decisions) {
        const updated = this.stagingService.reviewRecord(
          item.stagingId,
          item.decision,
          authenticatedUser.id,
          item.notes || `${item.decision} via signed offline packet ${packetId}`
        );
        applied.push({ stagingId: updated.id, reviewStatus: updated.reviewStatus });
      }

      return {
        packetId,
        reviewerId: authenticatedUser.id,
        appliedCount: applied.length,
        applied,
      };
    });
  }
}
