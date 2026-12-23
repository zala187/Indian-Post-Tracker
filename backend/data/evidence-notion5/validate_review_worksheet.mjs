// Validates a completed Compliance Officer review worksheet CSV before submission.
// Rejects blank decisions, missing reviewer identity/timestamp, missing reason on REJECT/HOLD,
// or approving a HOLD_SOURCE_CONFLICT record without an explicit resolution note.
import fs from 'fs';

const file = process.argv[2] || 'backend/data/evidence-notion5/task6_human_review_worksheet.csv';
const lines = fs.readFileSync(file, 'utf8').trim().split(/\r?\n/);

function parseCsvLine(line) {
  const out = [];
  let cur = '';
  let inQ = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (inQ) {
      if (ch === '"' && line[i + 1] === '"') { cur += '"'; i++; }
      else if (ch === '"') inQ = false;
      else cur += ch;
    } else if (ch === '"') inQ = true;
    else if (ch === ',') { out.push(cur); cur = ''; }
    else cur += ch;
  }
  out.push(cur);
  return out;
}

// Explicit, documented worksheet-to-API decision mapping layer.
// Unsupported decisions are never silently transformed.
export const WORKSHEET_TO_API_DECISION = Object.freeze({
  APPROVE: 'APPROVED',
  REJECT: 'REJECTED',
  HOLD: 'HOLD',
});

const PLACEHOLDER_IDENTITIES = new Set([
  '', 'TODO', 'CHANGE_ME', 'PLACEHOLDER', 'DEVELOPER', 'REPO_OWNER',
  'ADMIN', 'TEST', 'DUMMY', 'FAKE', 'SAMPLE', 'EXAMPLE', 'USER',
]);

function isPlaceholderIdentity(val) {
  const t = String(val || '').trim();
  return !t || /^<.*>$/.test(t) || PLACEHOLDER_IDENTITIES.has(t.toUpperCase());
}

const errors = [];
const mappedDecisions = [];
const configuredOfficerId = (process.env.COMPLIANCE_OFFICER_ID || '').trim();
const configuredOfficerName = (process.env.COMPLIANCE_OFFICER_NAME || '').trim();

if (!configuredOfficerId || isPlaceholderIdentity(configuredOfficerId)) {
  errors.push('Config error: COMPLIANCE_OFFICER_ID is missing or a placeholder value (failing closed).');
}
if (!configuredOfficerName || isPlaceholderIdentity(configuredOfficerName)) {
  errors.push('Config error: COMPLIANCE_OFFICER_NAME is missing or a placeholder value (failing closed).');
}

for (let i = 1; i < lines.length; i++) {
  const [id, , , , bucket, , sourceUrl, sourceSha256, decision, revId, revName, notes, ts] = parseCsvLine(lines[i]);
  const d = (decision || '').trim().toUpperCase();
  const apiDecision = WORKSHEET_TO_API_DECISION[d];
  const noteTrim = (notes || '').trim();
  const bucketTrim = (bucket || '').trim().toUpperCase();
  const revIdTrim = (revId || '').trim();
  const revNameTrim = (revName || '').trim();
  if (!sourceUrl?.trim() || !/^[a-f0-9]{64}$/i.test((sourceSha256 || '').trim())) {
    errors.push(`Row ${i} (${id}): missing source_url or valid 64-char source_sha256`);
  }
  if (!apiDecision) {
    errors.push(`Row ${i} (${id}): invalid/blank decision "${decision}" (must be APPROVE, REJECT, or HOLD)`);
    continue;
  }
  if (!revIdTrim || !revNameTrim) {
    errors.push(`Row ${i} (${id}): missing reviewer_id or reviewer_name`);
  } else {
    if (isPlaceholderIdentity(revIdTrim) || isPlaceholderIdentity(revNameTrim)) {
      errors.push(`Row ${i} (${id}): placeholder reviewer_id or reviewer_name rejected`);
    }
    if (configuredOfficerId && revIdTrim !== configuredOfficerId) {
      errors.push(`Row ${i} (${id}): unauthorized reviewer_id "${revIdTrim}"`);
    }
    if (configuredOfficerName && revNameTrim !== configuredOfficerName) {
      errors.push(`Row ${i} (${id}): reviewer_name "${revNameTrim}" does not match server-configured COMPLIANCE_OFFICER_NAME`);
    }
  }
  if (!ts?.trim()) {
    errors.push(`Row ${i} (${id}): missing timestamp_ist`);
  }
  if ((d === 'REJECT' || d === 'HOLD') && !noteTrim) {
    errors.push(`Row ${i} (${id}): mandatory reason_or_notes missing for ${d}`);
  }
  if ((bucketTrim === 'HOLD_SOURCE_CONFLICT' || bucketTrim === 'REJECT_MISMATCH_DETECTED') && d === 'APPROVE') {
    errors.push(`Row ${i} (${id}): APPROVE is blocked by backend for ${bucketTrim} records (cannot approve even with notes)`);
  }
  if (id === 'STG-152137-7' && !noteTrim) {
    errors.push(`Row ${i} (${id}): explicit resolution note is mandatory for STG-152137-7`);
  }
  mappedDecisions.push({ stagingId: id, worksheetDecision: d, apiDecision, notes: noteTrim });
}

if (errors.length > 0) {
  console.error(`WORKSHEET_INVALID (${errors.length} errors):`);
  for (const e of errors.slice(0, 10)) console.error(`  - ${e}`);
  process.exit(1);
}
console.log(`WORKSHEET_VALID: ${lines.length - 1} records ready for authorized submission.`);
