import assert from 'assert';
import path from 'path';
import { fileURLToPath } from 'url';
import Fastify from 'fastify';
import adminMetadataRoutes from '../src/routes/adminMetadata.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function runFastifyRouteTests() {
  console.log('================================================================');
  console.log(' FASTIFY ADMIN METADATA ROUTE INTEGRATION SUITE                 ');
  console.log('================================================================\n');

  process.env.COMPLIANCE_API_KEY = 'statutory-compliance-secret-key-2026';
  process.env.COMPLIANCE_OFFICER_ID = 'compliance-officer-01';
  process.env.COMPLIANCE_OFFICER_NAME = 'Senior Compliance Officer';

  const app = Fastify({ logger: false });
  await app.register(adminMetadataRoutes, { prefix: '/api' });

  // 1. Anonymous Access Rejection (401)
  console.log('[1/5] Testing Anonymous Access Rejection...');
  const res1 = await app.inject({
    method: 'GET',
    url: '/api/admin/metadata/pending',
  });
  assert.strictEqual(res1.statusCode, 401, 'Anonymous request must return 401');
  const body1 = JSON.parse(res1.body);
  assert.strictEqual(body1.success, false);
  assert.strictEqual(body1.error.code, 'UNAUTHORIZED_ACCESS');
  console.log('✓ PASS: Anonymous request rejected with 401 UNAUTHORIZED_ACCESS');

  // 2. Invalid Token Rejection (403)
  console.log('[2/5] Testing Invalid Token Rejection...');
  const res2 = await app.inject({
    method: 'GET',
    url: '/api/admin/metadata/pending',
    headers: { authorization: 'Bearer forged-invalid-token' },
  });
  assert.strictEqual(res2.statusCode, 403, 'Invalid token must return 403');
  const body2 = JSON.parse(res2.body);
  assert.strictEqual(body2.success, false);
  assert.strictEqual(body2.error.code, 'INVALID_CREDENTIALS');
  console.log('✓ PASS: Invalid credentials rejected with 403 INVALID_CREDENTIALS');

  // 3. Authenticated Pending Queue (200)
  console.log('[3/5] Testing Authenticated Pending Queue Retrieval...');
  const res3 = await app.inject({
    method: 'GET',
    url: '/api/admin/metadata/pending',
    headers: { authorization: 'Bearer statutory-compliance-secret-key-2026' },
  });
  assert.strictEqual(res3.statusCode, 200, 'Authenticated request must return 200');
  const body3 = JSON.parse(res3.body);
  assert.strictEqual(body3.success, true);
  assert.strictEqual(body3.data.totalPending, 8);
  assert.strictEqual(body3.data.reviewer.role, 'COMPLIANCE_OFFICER');
  console.log(`✓ PASS: Authenticated request returned ${body3.data.totalPending} pending records`);

  // 4. Single Record Review Detail (200)
  console.log('[4/5] Testing Single Record Review Detail...');
  const res4 = await app.inject({
    method: 'GET',
    url: '/api/admin/metadata/review/STG-119421-1',
    headers: { authorization: 'Bearer statutory-compliance-secret-key-2026' },
  });
  assert.strictEqual(res4.statusCode, 200);
  const body4 = JSON.parse(res4.body);
  assert.strictEqual(body4.success, true);
  assert.strictEqual(body4.data.record.id, 'STG-119421-1');
  assert.strictEqual(body4.data.record.schemeCode, '119421');
  assert.strictEqual(body4.data.dbFund.schemeName, 'Tata Money Market Fund');
  assert.strictEqual(body4.data.dbFund.portfolioStatus, 'PORTFOLIO_VERIFIED');
  console.log('✓ PASS: Retrieved single record review with live DB comparison');

  // 5. Gate 1 Promotion Rejection When Not Approved (400)
  console.log('[5/5] Testing Gate 1 Promotion Rejection when Pending...');
  const res5 = await app.inject({
    method: 'POST',
    url: '/api/admin/metadata/promote/STG-119421-1',
    headers: { authorization: 'Bearer statutory-compliance-secret-key-2026' },
    payload: { dryRun: true },
  });
  assert.strictEqual(res5.statusCode, 400);
  const body5 = JSON.parse(res5.body);
  assert.strictEqual(body5.success, false);
  assert.strictEqual(body5.error.code, 'RECORD_NOT_APPROVED');
  console.log('✓ PASS: Gate 1 blocked promotion of PENDING_APPROVAL record (HTTP 400 RECORD_NOT_APPROVED)');

  await app.close();
  console.log('\n================================================================');
  console.log(' ALL 5 FASTIFY ROUTE INTEGRATION TESTS PASSED CLEANLY!         ');
  console.log('================================================================');
}

runFastifyRouteTests().catch(err => {
  console.error('Route Test Failure:', err);
  process.exit(1);
});
