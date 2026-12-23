import assert from 'node:assert/strict';
import {
  validateOfficialSourceUrl,
  computeSha256,
  evaluateAndStageFactsheet,
} from '../src/services/staging/factsheetIngestionService.js';

let passed = 0;
let failed = 0;

async function test(name, fn) {
  try {
    await fn();
    console.log(`PASS: ${name}`);
    passed++;
  } catch (err) {
    console.error(`FAIL: ${name} -> ${err.message}`);
    failed++;
  }
}

const VALID_PDF = Buffer.from('%PDF-1.7\n1 0 obj<<>>endobj\n%%EOF\n', 'latin1');
const VALID_PDF_2 = Buffer.from('%PDF-1.7\n2 0 obj<<>>endobj\n%%EOF\n', 'latin1');
const OFFICIAL_URL = 'https://mf.nipponindiaim.com/sid/nippon-corp-bond.pdf';

async function main() {
  await test('1. Official-source URL validation allows HTTPS AMC/SEBI and blocks untrusted/HTTP', () => {
    assert.equal(validateOfficialSourceUrl(OFFICIAL_URL).valid, true);
    assert.equal(validateOfficialSourceUrl('https://www.sebi.gov.in/filings/sid.pdf').valid, true);
    assert.equal(validateOfficialSourceUrl('http://mf.nipponindiaim.com/sid.pdf').valid, false);
    assert.equal(validateOfficialSourceUrl('https://random-blog.example.com/sid.pdf').valid, false);
  });

  await test('2. Rejects non-statutory product note for scheme 109472', () => {
    const res = evaluateAndStageFactsheet({
      schemeCode: '109472',
      amcCode: 'nippon-mf',
      sourceUrl: OFFICIAL_URL,
      pdfInput: VALID_PDF,
      evidenceType: 'SECONDARY_PRODUCT_NOTE_ONLY',
      extracted: { schemeCode: '109472', benchmark: 'NIFTY Corporate Bond Index A-II' },
    });
    assert.equal(res.status, 'BLOCKED_NON_STATUTORY_SOURCE');
    assert.equal(res.record, null);
  });

  await test('3. Rejects invalid PDF header and SHA-256 mismatch', () => {
    const badPdf = evaluateAndStageFactsheet({
      schemeCode: '119421',
      amcCode: 'tata-mf',
      sourceUrl: 'https://www.tatamutualfund.com/sid.pdf',
      pdfInput: Buffer.from('<html>not a pdf</html>'),
      extracted: { schemeCode: '119421' },
    });
    assert.equal(badPdf.status, 'REJECTED');
    assert.equal(badPdf.reason, 'INVALID_PDF_HEADER');

    const badHash = evaluateAndStageFactsheet({
      schemeCode: '119421',
      amcCode: 'tata-mf',
      sourceUrl: 'https://www.tatamutualfund.com/sid.pdf',
      pdfInput: VALID_PDF,
      expectedSha256: '0'.repeat(64),
      extracted: { schemeCode: '119421' },
    });
    assert.equal(badHash.status, 'REJECTED');
    assert.equal(badHash.reason, 'SHA256_MISMATCH');
  });

  await test('4. Rejects scheme identity mismatch', () => {
    const res = evaluateAndStageFactsheet({
      schemeCode: '119421',
      amcCode: 'tata-mf',
      sourceUrl: 'https://www.tatamutualfund.com/sid.pdf',
      pdfInput: VALID_PDF,
      extracted: { schemeCode: '999999', benchmark: 'Wrong' },
    });
    assert.equal(res.status, 'REJECTED');
    assert.match(res.reason, /SCHEME_IDENTITY_MISMATCH/);
  });

  await test('5. Valid primary SID stages as PENDING_APPROVAL with SHA-256 provenance and never auto-approves', () => {
    const now = new Date('2026-12-20T00:00:00Z');
    const res = evaluateAndStageFactsheet({
      schemeCode: '109472',
      amcCode: 'nippon-mf',
      sourceUrl: OFFICIAL_URL,
      pdfInput: VALID_PDF,
      evidenceType: 'PRIMARY_SID',
      effectiveDate: '2026-06-01',
      extracted: { schemeCode: '109472', fundManager: 'Vivek Sharma', benchmark: 'NIFTY Corporate Bond Index A-II' },
      existingStagingRecords: [],
      now,
    });
    assert.equal(res.status, 'PENDING_APPROVAL');
    assert.equal(res.record.autoApproved, false);
    assert.equal(res.record.sourceSha256, computeSha256(VALID_PDF));
    assert.equal(res.record.reviewStatus, 'PENDING_APPROVAL');

    // 6. Idempotent repeat ingestion detects duplicate (schemeCode, sourceSha256)
    const dup = evaluateAndStageFactsheet({
      schemeCode: '109472',
      amcCode: 'nippon-mf',
      sourceUrl: OFFICIAL_URL,
      pdfInput: VALID_PDF,
      evidenceType: 'PRIMARY_SID',
      effectiveDate: '2026-06-01',
      extracted: { schemeCode: '109472', fundManager: 'Vivek Sharma', benchmark: 'NIFTY Corporate Bond Index A-II' },
      existingStagingRecords: [res.record],
      now,
    });
    assert.equal(dup.status, 'SKIPPED_DUPLICATE');

    // 7. Conflicting metadata from a different PDF is quarantined
    const conflict = evaluateAndStageFactsheet({
      schemeCode: '109472',
      amcCode: 'nippon-mf',
      sourceUrl: OFFICIAL_URL,
      pdfInput: VALID_PDF_2,
      evidenceType: 'PRIMARY_SID',
      effectiveDate: '2026-10-01',
      extracted: { schemeCode: '109472', fundManager: 'Different Manager', benchmark: 'NIFTY Corporate Bond Index A-II' },
      existingStagingRecords: [res.record],
      now,
    });
    assert.equal(conflict.status, 'QUARANTINED_CONFLICT');
    assert.equal(conflict.record.quarantineReason, 'METADATA_CONFLICT_WITH_EXISTING_RECORD');
  });

  await test('8. Stale document exceeding maxAgeDays is quarantined', () => {
    const res = evaluateAndStageFactsheet({
      schemeCode: '119421',
      amcCode: 'tata-mf',
      sourceUrl: 'https://www.tatamutualfund.com/old-sid.pdf',
      pdfInput: VALID_PDF,
      evidenceType: 'PRIMARY_SID',
      effectiveDate: '2024-01-01',
      extracted: { schemeCode: '119421', benchmark: 'CRISIL Money Market Index' },
      now: new Date('2026-12-20T00:00:00Z'),
    });
    assert.equal(res.status, 'QUARANTINED_STALE');
    assert.equal(res.record.quarantineReason, 'STALE_DOCUMENT_EXCEEDS_MAX_AGE');
  });

  console.log(`\nSummary: ${passed} passed, ${failed} failed`);
  if (failed > 0) process.exit(1);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
