// Safe REQ-20 Factsheet & Statutory SID Ingestion Service
// Enforces official-source validation, PDF integrity, SHA-256 provenance,
// scheme identity matching, stale/conflict quarantine, and idempotency.
// Never auto-approves compliance decisions.

import crypto from 'crypto';
import fs from 'fs';

export const ALLOWED_OFFICIAL_HOSTS = [
  'sebi.gov.in',
  'amfiindia.com',
  'tatamutualfund.com',
  'dspim.com',
  'barodabnpparibasmf.in',
  'heliosmf.in',
  'quantumamc.com',
  'samcomf.com',
  'zerodhafundhouse.com',
  'capitalmindmf.com',
  'monarchmf.com',
  'mf.nipponindiaim.com',
  'hdfcfund.com',
  'sbimf.com',
  'icicipruamc.com',
  'ppfas.com',
  'motilaloswalmf.com',
  'growwmf.in',
];

/**
 * Validate that a source URL is HTTPS and hosted on an allowlisted official AMC/regulatory domain.
 * @param {string} sourceUrl
 * @returns {{ valid: boolean, reason?: string, hostname?: string }}
 */
export function validateOfficialSourceUrl(sourceUrl) {
  if (typeof sourceUrl !== 'string' || !sourceUrl.trim()) {
    return { valid: false, reason: 'EMPTY_SOURCE_URL' };
  }
  let parsed;
  try {
    parsed = new URL(sourceUrl.trim());
  } catch {
    return { valid: false, reason: 'MALFORMED_SOURCE_URL' };
  }
  if (parsed.protocol !== 'https:') {
    return { valid: false, reason: 'NON_HTTPS_SOURCE_URL' };
  }
  const host = parsed.hostname.toLowerCase();
  const allowed = ALLOWED_OFFICIAL_HOSTS.some(
    (domain) => host === domain || host.endsWith(`.${domain}`)
  );
  if (!allowed) {
    return { valid: false, reason: `UNTRUSTED_SOURCE_HOST:${host}` };
  }
  return { valid: true, hostname: host };
}

/**
 * Compute SHA-256 hex digest for a Buffer or file path.
 */
export function computeSha256(input) {
  const buf = Buffer.isBuffer(input) ? input : fs.readFileSync(input);
  return crypto.createHash('sha256').update(buf).digest('hex');
}

/**
 * Validate that a buffer starts with the PDF magic header and meets minimum length.
 */
export function isValidPdfBuffer(buffer) {
  if (!Buffer.isBuffer(buffer) || buffer.length < 16) return false;
  return buffer.subarray(0, 5).toString('latin1') === '%PDF-';
}

/**
 * Retry wrapper with timeout for remote official-source fetches.
 */
export async function fetchWithRetry(fetchFn, { retries = 2, timeoutMs = 15000, backoffMs = 250 } = {}) {
  let lastErr;
  for (let attempt = 0; attempt <= retries; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      return await fetchFn(controller.signal);
    } catch (err) {
      lastErr = err;
      if (attempt < retries) {
        await new Promise((r) => setTimeout(r, backoffMs * (attempt + 1)));
      }
    } finally {
      clearTimeout(timer);
    }
  }
  throw lastErr;
}

/**
 * Evaluate and stage a single parsed primary statutory document safely into an array of staging records.
 * Never mutates input records in place and never sets reviewStatus to APPROVED.
 *
 * @param {object} opts
 * @param {string} opts.schemeCode
 * @param {string} opts.amcCode
 * @param {string} opts.sourceUrl
 * @param {Buffer|string} opts.pdfInput - PDF Buffer or file path
 * @param {string} [opts.expectedSha256]
 * @param {string} opts.evidenceType - e.g. 'PRIMARY_SID' | 'PRIMARY_KIM'
 * @param {string|null} [opts.effectiveDate] - ISO date YYYY-MM-DD
 * @param {object} opts.extracted - { schemeCode, fundManager?, benchmark?, exitLoad? }
 * @param {Array<object>} opts.existingStagingRecords
 * @param {number} [opts.maxAgeDays=540]
 * @param {Date} [opts.now=new Date()]
 */
export function evaluateAndStageFactsheet({
  schemeCode,
  amcCode,
  sourceUrl,
  pdfInput,
  expectedSha256 = null,
  evidenceType = 'PRIMARY_SID',
  effectiveDate = null,
  extracted = {},
  existingStagingRecords = [],
  maxAgeDays = 540,
  now = new Date(),
}) {
  const urlCheck = validateOfficialSourceUrl(sourceUrl);
  if (!urlCheck.valid) {
    return { status: 'REJECTED', reason: urlCheck.reason, record: null };
  }

  if (evidenceType !== 'PRIMARY_SID' && evidenceType !== 'PRIMARY_KIM') {
    return { status: 'BLOCKED_NON_STATUTORY_SOURCE', reason: `UNSUPPORTED_EVIDENCE_TYPE:${evidenceType}`, record: null };
  }

  const pdfBuffer = Buffer.isBuffer(pdfInput) ? pdfInput : fs.readFileSync(pdfInput);
  if (!isValidPdfBuffer(pdfBuffer)) {
    return { status: 'REJECTED', reason: 'INVALID_PDF_HEADER', record: null };
  }

  const sourceSha256 = computeSha256(pdfBuffer);
  if (expectedSha256 && sourceSha256.toLowerCase() !== expectedSha256.toLowerCase()) {
    return { status: 'REJECTED', reason: 'SHA256_MISMATCH', sourceSha256, record: null };
  }

  if (String(extracted.schemeCode || '') !== String(schemeCode)) {
    return {
      status: 'REJECTED',
      reason: `SCHEME_IDENTITY_MISMATCH:expected=${schemeCode},actual=${extracted.schemeCode}`,
      record: null,
    };
  }

  // Idempotency / duplicate detection on (schemeCode, sourceSha256)
  const dup = existingStagingRecords.find(
    (r) => String(r.schemeCode) === String(schemeCode) && (r.sourceSha256 || '').toLowerCase() === sourceSha256.toLowerCase()
  );
  if (dup) {
    return { status: 'SKIPPED_DUPLICATE', reason: `ALREADY_STAGED:${dup.id}`, sourceSha256, record: dup };
  }

  // Check stale document age
  let isStale = false;
  if (effectiveDate) {
    const effTime = new Date(effectiveDate).getTime();
    if (!Number.isNaN(effTime)) {
      const ageDays = (now.getTime() - effTime) / (1000 * 60 * 60 * 24);
      if (ageDays > maxAgeDays) isStale = true;
    }
  }

  // Check conflict with existing active/pending/approved record for the same schemeCode
  const existingForScheme = existingStagingRecords.find(
    (r) => String(r.schemeCode) === String(schemeCode) && r.reviewStatus !== 'REJECTED'
  );
  let hasConflict = false;
  if (existingForScheme && existingForScheme.extracted) {
    for (const field of ['fundManager', 'benchmark', 'exitLoad']) {
      const prevVal = existingForScheme.extracted[field] ?? null;
      const nextVal = extracted[field] ?? null;
      if (prevVal !== null && nextVal !== null && String(prevVal).trim() !== String(nextVal).trim()) {
        hasConflict = true;
        break;
      }
    }
  }

  const reviewStatus = hasConflict
    ? 'QUARANTINED_CONFLICT'
    : isStale
    ? 'QUARANTINED_STALE'
    : 'PENDING_APPROVAL';

  const nextIdx = existingStagingRecords.length + 1;
  const documentType = evidenceType === 'PRIMARY_SID' ? 'SID' : 'KIM';
  const record = {
    id: `STG-${schemeCode}-${nextIdx}`,
    schemeCode: String(schemeCode),
    amcCode,
    evidenceType,
    documentType,
    sourceUrl: sourceUrl.trim(),
    sourceSha256,
    documentSha256: sourceSha256,
    sha256: sourceSha256,
    effectiveDate,
    documentEffectiveDate: effectiveDate,
    retrievedAt: now.toISOString(),
    proposedFundManager: extracted.fundManager ?? null,
    proposedExitLoad: extracted.exitLoad ?? null,
    benchmark: extracted.benchmark ?? null,
    extracted: {
      schemeCode: String(schemeCode),
      fundManager: extracted.fundManager ?? null,
      benchmark: extracted.benchmark ?? null,
      exitLoad: extracted.exitLoad ?? null,
    },
    isDuplicate: false,
    duplicateRefId: null,
    reviewStatus,
    quarantineReason: hasConflict
      ? 'METADATA_CONFLICT_WITH_EXISTING_RECORD'
      : isStale
      ? 'STALE_DOCUMENT_EXCEEDS_MAX_AGE'
      : null,
    autoApproved: false,
  };

  return {
    status: reviewStatus,
    reason: record.quarantineReason,
    sourceSha256,
    record,
  };
}
