import assert from 'node:assert/strict';
import Fastify from 'fastify';
import adminMetadataRoutes, { classifyReviewBucket } from '../src/routes/adminMetadata.js';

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

test('1. Approve-ready primary record classifies as VERIFIED_AWAITING_HUMAN_APPROVAL', () => {
  const c = classifyReviewBucket({ id: 'STG-109472-23', evidenceType: 'PRIMARY_SID' });
  assert.equal(c.bucket, 'VERIFIED_AWAITING_HUMAN_APPROVAL');
});

test('2. Helios STG-152137-7 and conflict/stale records classify as HOLD_SOURCE_CONFLICT', () => {
  assert.equal(classifyReviewBucket({ id: 'STG-152137-7' }).bucket, 'HOLD_SOURCE_CONFLICT');
  assert.equal(
    classifyReviewBucket({ id: 'STG-999999-1', quarantineReason: 'STALE_DOCUMENT_EXCEEDS_MAX_AGE' }).bucket,
    'HOLD_SOURCE_CONFLICT'
  );
});

test('3. Mismatch records classify as REJECT_MISMATCH_DETECTED', () => {
  assert.equal(
    classifyReviewBucket({ id: 'STG-888888-1', quarantineReason: 'SHA256_MISMATCH' }).bucket,
    'REJECT_MISMATCH_DETECTED'
  );
  assert.equal(
    classifyReviewBucket({ id: 'STG-888888-2', validationStatus: 'SCHEME_IDENTITY_MISMATCH' }).bucket,
    'REJECT_MISMATCH_DETECTED'
  );
});

test('4. Explicit verificationClassification.bucket is preserved', () => {
  const c = classifyReviewBucket({
    id: 'STG-123456-1',
    verificationClassification: { bucket: 'HOLD_SOURCE_CONFLICT', reason: 'Explicit override' },
  });
  assert.equal(c.bucket, 'HOLD_SOURCE_CONFLICT');
});

async function runRouteGuardCheck() {
  const prevKey = process.env.COMPLIANCE_API_KEY;
  const prevOfficerId = process.env.COMPLIANCE_OFFICER_ID;
  const prevOfficerName = process.env.COMPLIANCE_OFFICER_NAME;
  process.env.COMPLIANCE_API_KEY = 'bucket-guard-test-key';
  process.env.COMPLIANCE_OFFICER_ID = 'bucket-guard-officer';
  process.env.COMPLIANCE_OFFICER_NAME = 'Bucket Guard Officer';
  const app = Fastify({ logger: false });
  await app.register(adminMetadataRoutes, { prefix: '/api' });
  await app.ready();
  try {
    const res = await app.inject({
      method: 'POST',
      url: '/api/admin/metadata/approve/STG-152137-7',
      headers: { authorization: 'Bearer bucket-guard-test-key' },
      payload: { notes: 'Attempting accidental approval of conflict record' },
    });
    assert.equal(res.statusCode, 400);
    assert.equal(res.json().error.code, 'CANNOT_APPROVE_CONFLICT_OR_MISMATCH');
    console.log('PASS: 5. POST /approve blocks accidental approval of HOLD_SOURCE_CONFLICT record STG-152137-7');
    passed++;
  } catch (err) {
    console.error(`FAIL: 5. POST /approve conflict guard -> ${err.message}`);
    failed++;
  } finally {
    if (prevKey === undefined) delete process.env.COMPLIANCE_API_KEY;
    else process.env.COMPLIANCE_API_KEY = prevKey;
    if (prevOfficerId === undefined) delete process.env.COMPLIANCE_OFFICER_ID;
    else process.env.COMPLIANCE_OFFICER_ID = prevOfficerId;
    if (prevOfficerName === undefined) delete process.env.COMPLIANCE_OFFICER_NAME;
    else process.env.COMPLIANCE_OFFICER_NAME = prevOfficerName;
    await app.close();
  }
  console.log(`\nSummary: ${passed} passed, ${failed} failed`);
  if (failed > 0) process.exit(1);
}

runRouteGuardCheck();
