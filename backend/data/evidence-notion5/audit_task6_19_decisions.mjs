// Strictly read-only Task 6 post-submission audit validator for the 19-record review batch.
// Never writes to production, never modifies staging records or worksheet, never prints secrets.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DEFAULT_WORKSHEET_PATH = path.resolve(__dirname, 'task6_human_review_worksheet.csv');
const DEFAULT_STAGING_PATH = path.resolve(__dirname, '../staging/metadata_staging_records.json');

const WORKSHEET_PATH = process.argv[2] ? path.resolve(process.argv[2]) : DEFAULT_WORKSHEET_PATH;
const STAGING_PATH = process.argv[3] ? path.resolve(process.argv[3]) : DEFAULT_STAGING_PATH;

const PLACEHOLDERS = new Set([
  '', 'TODO', 'CHANGE_ME', 'PLACEHOLDER', 'DEVELOPER', 'REPO_OWNER',
  'ADMIN', 'TEST', 'DUMMY', 'FAKE', 'SAMPLE', 'EXAMPLE', 'USER',
]);

function isPlaceholder(val) {
  const t = String(val || '').trim();
  return !t || /^<.*>$/.test(t) || PLACEHOLDERS.has(t.toUpperCase());
}

const worksheetLines = fs.readFileSync(WORKSHEET_PATH, 'utf8').trim().split(/\r?\n/);
const expectedIds = worksheetLines.slice(1).map((l) => l.split(',')[0].trim()).filter(Boolean);
const stagingAll = JSON.parse(fs.readFileSync(STAGING_PATH, 'utf8'));

const seen = new Map();
const dupIds = [];
for (const r of stagingAll) {
  if (!expectedIds.includes(r.id)) continue;
  if (seen.has(r.id)) dupIds.push(r.id);
  else seen.set(r.id, r);
}
const matched = expectedIds.map((id) => seen.get(id)).filter(Boolean);
const missingIds = expectedIds.filter((id) => !seen.has(id));

const configuredOfficerId = (process.env.COMPLIANCE_OFFICER_ID || '').trim();
const officerConfigValid = Boolean(configuredOfficerId) && !isPlaceholder(configuredOfficerId);
const allowedFinalStatuses = new Set(['APPROVED', 'REJECTED', 'HOLD']);

const pendingIds = matched.filter((r) => r.reviewStatus === 'PENDING_APPROVAL').map((r) => r.id);
const invalidStatusIds = matched
  .filter((r) => !allowedFinalStatuses.has(r.reviewStatus) && r.reviewStatus !== 'PENDING_APPROVAL')
  .map((r) => `${r.id}:${r.reviewStatus}`);

const badReviewerIds = matched
  .filter((r) => {
    if (r.reviewStatus === 'PENDING_APPROVAL') return false;
    const rev = String(r.reviewedBy || '').trim();
    if (!rev || isPlaceholder(rev)) return true;
    if (!officerConfigValid || rev !== configuredOfficerId) return true;
    return false;
  })
  .map((r) => r.id);

const badTimestampIds = matched
  .filter((r) => {
    if (r.reviewStatus === 'PENDING_APPROVAL') return false;
    return !r.reviewedAt || !Number.isFinite(Date.parse(r.reviewedAt));
  })
  .map((r) => r.id);

const missingNotesIds = matched
  .filter((r) => {
    if (!['REJECTED', 'HOLD'].includes(r.reviewStatus) && r.id !== 'STG-152137-7') return false;
    if (r.reviewStatus === 'PENDING_APPROVAL') return false;
    return !String(r.reviewNotes || '').trim();
  })
  .map((r) => r.id);

const holdPromotedIds = matched
  .filter((r) => r.reviewStatus === 'HOLD' && (r.isPromoted === true || r.promotedAt))
  .map((r) => r.id);

const conflictApprovedIds = matched
  .filter((r) => r.id === 'STG-152137-7' && r.reviewStatus === 'APPROVED')
  .map((r) => r.id);

const checks = [
  { name: 'ALL_19_IDS_PRESENT', pass: missingIds.length === 0 && expectedIds.length === 19, detail: `expected=${expectedIds.length}, found=${matched.length}, missing=${missingIds.length}` },
  { name: 'NO_DUPLICATE_STAGING_IDS', pass: dupIds.length === 0, detail: `duplicates=${dupIds.length}` },
  { name: 'NO_PENDING_RECORDS', pass: pendingIds.length === 0, detail: `pending=${pendingIds.length}` },
  { name: 'VALID_FINAL_DECISION_STATUS', pass: invalidStatusIds.length === 0 && pendingIds.length === 0, detail: `invalid=${invalidStatusIds.length}` },
  { name: 'REVIEWER_IDENTITY_VERIFIED', pass: badReviewerIds.length === 0 && pendingIds.length === 0 && officerConfigValid, detail: `bad=${badReviewerIds.length}, officerConfigValid=${officerConfigValid}` },
  { name: 'SERVER_TIMESTAMP_PRESENT', pass: badTimestampIds.length === 0 && pendingIds.length === 0, detail: `missingOrInvalid=${badTimestampIds.length}` },
  { name: 'MANDATORY_NOTES_PRESENT', pass: missingNotesIds.length === 0 && pendingIds.length === 0, detail: `missingNotes=${missingNotesIds.length}` },
  { name: 'HOLD_NOT_PROMOTED', pass: holdPromotedIds.length === 0, detail: `holdPromoted=${holdPromotedIds.length}` },
  { name: 'CONFLICT_STG_152137_7_NOT_APPROVED', pass: conflictApprovedIds.length === 0, detail: `conflictApproved=${conflictApprovedIds.length}` },
];

const byStatus = {};
for (const r of matched) byStatus[r.reviewStatus] = (byStatus[r.reviewStatus] || 0) + 1;

console.log(JSON.stringify({
  auditMode: 'READ_ONLY',
  worksheetPath: path.normalize(WORKSHEET_PATH),
  stagingPath: path.normalize(STAGING_PATH),
  totalRecords: matched.length,
  byStatus,
  overallResult: checks.every((c) => c.pass) ? 'PASS' : 'FAIL',
  checks,
}, null, 2));

process.exit(checks.every((c) => c.pass) ? 0 : 1);
