// REQ-20 Secondary Staging Batch Integration & Negative Validation Test Suite
// Tests combined 38-row primary + 555-row Nippon secondary batch behavior without modifying staging or production data.

import fs from 'fs';
import os from 'os';
import path from 'path';
import crypto from 'crypto';
import assert from 'node:assert';
import dotenv from 'dotenv';
import Fastify from 'fastify';

dotenv.config({ path: path.resolve(process.cwd(), 'backend/.env') });

import prisma from '../src/prisma.js';
import adminMetadataRoutes from '../src/routes/adminMetadata.js';
import { MetadataStagingService } from '../src/services/staging/metadataStagingService.js';
import {
  VALID_STAGING_ID_REGEX,
  validateSecondaryRecord,
} from '../src/services/staging/secondaryBatchValidator.js';

async function runTests() {
  console.log('================================================================');
  console.log(' REQ-20: SECONDARY BATCH INTEGRATION & NEGATIVE TEST SUITE      ');
  console.log('================================================================\n');

  let passed = 0;
  let total = 0;
  function pass(label) {
    total++;
    passed++;
    console.log(`✓ PASS [${total}]: ${label}`);
  }

  const primaryPath = path.resolve(process.cwd(), 'backend/data/staging/metadata_staging_records.json');
  const backupPrimaryPath = path.resolve(process.cwd(), 'backend/data/backups/staging_2026-12-08T17-19-07-527Z/metadata_staging_records.json');
  const primarySha = crypto.createHash('sha256').update(fs.readFileSync(primaryPath)).digest('hex');

  // Test 1: Original 38-row ledger structural integrity vs pre-change backup (allowing only test_dsp_adapter reviewedAt timestamp if suite ran)
  if (fs.existsSync(backupPrimaryPath)) {
    const curRows = JSON.parse(fs.readFileSync(primaryPath, 'utf8'));
    const bakRows = JSON.parse(fs.readFileSync(backupPrimaryPath, 'utf8'));
    assert.strictEqual(curRows.length, bakRows.length, 'Primary ledger row count must match backup (38)');
    for (let i = 0; i < bakRows.length; i++) {
      const a = { ...bakRows[i] };
      const b = { ...curRows[i] };
      if (a.id === 'STG-103349-3' && b.id === 'STG-103349-3') {
        delete a.reviewedAt;
        delete b.reviewedAt;
      }
      assert.deepStrictEqual(b, a, `Primary row ${bakRows[i].id} content must remain unchanged vs backup`);
    }
  }
  const stagingService = new MetadataStagingService();
  const primaryOnly = stagingService.loadPrimaryStagingRecords();
  assert.strictEqual(primaryOnly.length, 38, 'Primary ledger must remain exactly 38 rows');
  pass(`Original 38-row ledger intact (${primaryOnly.length} rows, SHA-256 ${primarySha.slice(0, 16)}...)`);

  // Test 2: Combined listing loads original 38 + 555 Nippon expansion records
  const combined = stagingService.loadStagingRecords();
  assert.strictEqual(combined.length, 38 + 555, 'Combined staging records must equal 593 (38 + 555)');
  const primaryPending = primaryOnly.filter(r => r.reviewStatus === 'PENDING_APPROVAL');
  const combinedPending = combined.filter(r => r.reviewStatus === 'PENDING_APPROVAL');
  assert.strictEqual(primaryPending.length, 24, 'Primary pending records must equal 24');
  assert.strictEqual(combinedPending.length, 24 + 555, 'Combined pending records must equal 579');
  pass(`Combined loader exposes all 593 records (${combinedPending.length} PENDING_APPROVAL: 24 primary + 555 expansion)`);

  // Test 3: All 555 normalized IDs match Gate 3 format & remain PENDING_APPROVAL with source traceability
  const expansionLoaded = combined.filter(r => r.sourceBatch === 'REQ20-NIPPON-SID-EXPANSION-20261208');
  assert.strictEqual(expansionLoaded.length, 555, 'Exactly 555 expansion records must carry sourceBatch');
  assert.ok(expansionLoaded.every(r => VALID_STAGING_ID_REGEX.test(r.id)), 'All 555 IDs must pass Gate 3 regex');
  assert.ok(expansionLoaded.every(r => r.reviewStatus === 'PENDING_APPROVAL' && r.reviewedBy === null && r.reviewedAt === null), 'All 555 records must stay PENDING_APPROVAL with zero approvals');
  assert.ok(expansionLoaded.every(r => r.sourceBatchFile === 'backend/data/staging/nippon_sid_expansion_staging_batch.json' && r.evidenceLedgerPath), 'Source batch file & evidence ledger path required on all 555 records');
  assert.ok(expansionLoaded.every(r => String(r.sourceAuditNotes || '').includes('Legacy Expansion ID: STG-EXP-')), 'Legacy STG-EXP ID must be preserved in sourceAuditNotes');
  pass('All 555 expansion IDs match ^STG-\\d+-\\d+$, preserve PENDING_APPROVAL, and trace sourceBatch + legacy ID');

  // Test 4: No duplicate IDs across primary + secondary
  const allIds = new Set(combined.map(r => r.id));
  assert.strictEqual(allIds.size, 593, 'Zero duplicate IDs allowed across primary + secondary');
  pass('Zero ID collisions across all 593 combined records');

  // Test 5: Admin API anonymous access denied (401) & unconfigured key fail-closed (403)
  const app = Fastify({ logger: false });
  await app.register(adminMetadataRoutes, { prefix: '/api' });

  const origCompKey = process.env.COMPLIANCE_API_KEY;
  const origAdminKey = process.env.ADMIN_API_KEY;
  delete process.env.COMPLIANCE_API_KEY;
  delete process.env.ADMIN_API_KEY;

  const anonRes = await app.inject({ method: 'GET', url: '/api/admin/metadata/pending' });
  assert.strictEqual(anonRes.statusCode, 401);
  const unconfRes = await app.inject({ method: 'GET', url: '/api/admin/metadata/pending', headers: { authorization: 'Bearer attempt' } });
  assert.strictEqual(unconfRes.statusCode, 403);
  assert.strictEqual(JSON.parse(unconfRes.body).error.code, 'SERVER_AUTH_NOT_CONFIGURED');
  pass('Anonymous API access denied (401) and unconfigured auth fails closed (403)');

  // Test 6: Authorized API returns combined 579 pending records and detail review for expansion IDs
  const TEST_KEY = 'req20-isolated-verification-test-key';
  process.env.COMPLIANCE_API_KEY = TEST_KEY;
  const authHeaders = { authorization: `Bearer ${TEST_KEY}` };

  const pendingRes = await app.inject({ method: 'GET', url: '/api/admin/metadata/pending', headers: authHeaders });
  assert.strictEqual(pendingRes.statusCode, 200);
  const pendingJson = JSON.parse(pendingRes.body);
  assert.strictEqual(pendingJson.data.totalPending, 579);
  const sampleExpPending = pendingJson.data.records.find(r => r.id === 'STG-153274-39');
  assert.ok(sampleExpPending && sampleExpPending.dbStatus.exists && sampleExpPending.dbStatus.portfolioStatus === 'PORTFOLIO_VERIFIED');

  for (const sampleId of ['STG-153274-39', 'STG-109472-129', 'STG-151711-593']) {
    const revRes = await app.inject({ method: 'GET', url: `/api/admin/metadata/review/${sampleId}`, headers: authHeaders });
    assert.strictEqual(revRes.statusCode, 200, `Review endpoint must return 200 for ${sampleId}`);
    const revJson = JSON.parse(revRes.body);
    assert.strictEqual(revJson.data.record.sourceBatch, 'REQ20-NIPPON-SID-EXPANSION-20261208');
    assert.strictEqual(revJson.data.record.reviewStatus, 'PENDING_APPROVAL');
    assert.strictEqual(revJson.data.dbFund.portfolioStatus, 'PORTFOLIO_VERIFIED');
  }
  pass('Admin API returns 579 pending records & resolves review details for remapped expansion IDs');

  if (origCompKey) process.env.COMPLIANCE_API_KEY = origCompKey; else delete process.env.COMPLIANCE_API_KEY;
  if (origAdminKey) process.env.ADMIN_API_KEY = origAdminKey; else delete process.env.ADMIN_API_KEY;
  await app.close();

  // Test 7: Negative validator unit tests (duplicate ID, missing evidence, plan/option mismatch, invalid ID)
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'req20-sec-test-'));
  try {
    const tmpPrimary = path.join(tmpDir, 'primary.json');
    const tmpSecondary = path.join(tmpDir, 'secondary.json');
    const sampleRec = { ...expansionLoaded[0] };
    fs.writeFileSync(tmpPrimary, JSON.stringify([primaryOnly[0]], null, 2));

    // 7a. Duplicate ID vs primary throws SECONDARY_BATCH_VALIDATION_FAILED
    fs.writeFileSync(tmpSecondary, JSON.stringify([{ ...sampleRec, id: primaryOnly[0].id }], null, 2));
    const dupService = new MetadataStagingService({
      stagingFile: tmpPrimary,
      rootDir: process.cwd(),
      secondaryBatches: [{ batchId: 'TEST-BATCH', relativeFilePath: tmpSecondary, filePath: tmpSecondary, evidenceLedgerPath: 'test' }],
    });
    assert.throws(() => dupService.loadStagingRecords(), /DUPLICATE_ID/);

    // 7b. Missing evidence (SHA-256 / sourceUrl / FM) rejects cleanly
    const missingEvidence = validateSecondaryRecord({
      ...sampleRec,
      sourceUrl: '',
      documentSha256: 'bad-hash',
      proposedFundManager: '',
    });
    assert.strictEqual(missingEvidence.valid, false);
    assert.ok(missingEvidence.errors.includes('MISSING_OR_INVALID_SOURCE_URL'));
    assert.ok(missingEvidence.errors.includes('MISSING_OR_INVALID_SHA256'));
    assert.ok(missingEvidence.errors.includes('MISSING_FUND_MANAGER_EVIDENCE'));

    // 7c. Plan / Option mismatch rejection
    const mockDbMap = new Map([[
      sampleRec.schemeCode,
      { schemeCode: sampleRec.schemeCode, planType: 'Regular', optionType: 'IDCW', portfolioStatus: 'PORTFOLIO_VERIFIED' },
    ]]);
    const mismatchRes = validateSecondaryRecord(sampleRec, { dbFundMap: mockDbMap });
    assert.strictEqual(mismatchRes.valid, false);
    assert.ok(mismatchRes.errors.some(e => e.startsWith('PLAN_MISMATCH')));
    assert.ok(mismatchRes.errors.some(e => e.startsWith('OPTION_MISMATCH')));

    // 7d. Pre-approved / promoted record rejected when requirePendingOnly is set
    const preApproved = validateSecondaryRecord({ ...sampleRec, reviewStatus: 'APPROVED' }, { requirePendingOnly: true });
    assert.strictEqual(preApproved.valid, false);
    assert.ok(preApproved.errors.some(e => e.startsWith('NON_PENDING_INITIAL_STATUS')));

    // 7e. Legacy STG-EXP ID rejected when Gate 3 compliance is required
    const badIdRes = validateSecondaryRecord({ ...sampleRec, id: 'STG-EXP-153274-1' }, { requireValidId: true });
    assert.strictEqual(badIdRes.valid, false);
    assert.ok(badIdRes.errors.some(e => e.startsWith('INVALID_GATE3_ID')));

    pass('Negative validation tests reject duplicate IDs, missing evidence, plan/option mismatches, pre-approved status & legacy STG-EXP IDs');
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }

  // Test 8: Confirm 0 unintended writes to primary file or DB during read-only operations
  const primaryShaAfter = crypto.createHash('sha256').update(fs.readFileSync(primaryPath)).digest('hex');
  assert.strictEqual(primaryShaAfter, primarySha, 'Primary 38-row SHA-256 unchanged after all tests');
  pass('Zero primary ledger mutation after test suite execution');

  await prisma.$disconnect();

  console.log('\n================================================================');
  console.log(` ALL ${passed}/${total} REQ-20 SECONDARY STAGING TESTS PASSED CLEANLY!`);
  console.log('================================================================');
}

runTests().catch(async (err) => {
  console.error('REQ-20 integration test suite failed:', err);
  try { await prisma.$disconnect(); } catch (_) {}
  process.exit(1);
});
