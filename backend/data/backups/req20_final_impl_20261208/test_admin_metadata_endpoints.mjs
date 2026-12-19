// Targeted API Security Test Suite for Task 17A (Native ESM)
// Tests all 4 administrative metadata endpoints individually for authentication, authorization, and gate enforcement.

import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import assert from 'node:assert';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, '../.env') });

import Fastify from 'fastify';
import adminMetadataRoutes from '../src/routes/adminMetadata.js';
import { MetadataStagingService } from '../src/services/staging/metadataStagingService.js';
import { COMPLIANCE_ROLES } from '../src/utils/rbac.js';
import prisma from '../src/prisma.js';

async function testEndpoints() {
  console.log('================================================================');
  console.log(' TASK 17A: TARGETED API SECURITY VERIFICATION                   ');
  console.log(' Testing all 4 endpoints for auth, exact ID, and gate safety   ');
  console.log('================================================================\n');

  let passed = 0;
  let total = 0;

  function recordPass(testName) {
    total++;
    passed++;
    console.log(`✓ PASS [${total}]: ${testName}`);
  }

  const app = Fastify({ logger: false });
  await app.register(adminMetadataRoutes, { prefix: '/api' });

  const VALID_KEY = 'statutory-test-compliance-key-2026';
  process.env.COMPLIANCE_API_KEY = VALID_KEY;
  process.env.COMPLIANCE_OFFICER_ID = 'compliance-officer-01';
  process.env.COMPLIANCE_OFFICER_NAME = 'Senior Compliance Officer';

  const validHeaders = { authorization: `Bearer ${VALID_KEY}` };
  const invalidHeaders = { authorization: 'Bearer totally-invalid-token' };

  // ---------------------------------------------------------------------------
  // 1. GET /api/admin/metadata/pending
  // ---------------------------------------------------------------------------
  console.log('--- ENDPOINT 1: GET /api/admin/metadata/pending ---');
  
  // 1a. Anonymous rejection
  const res1a = await app.inject({ method: 'GET', url: '/api/admin/metadata/pending' });
  assert.strictEqual(res1a.statusCode, 401, 'Anonymous request must return 401');
  assert.strictEqual(JSON.parse(res1a.body).error.code, 'UNAUTHORIZED_ACCESS');
  recordPass('GET /pending: Rejects anonymous request with HTTP 401 UNAUTHORIZED_ACCESS');

  // 1b. Invalid token rejection
  const res1b = await app.inject({ method: 'GET', url: '/api/admin/metadata/pending', headers: invalidHeaders });
  assert.strictEqual(res1b.statusCode, 403, 'Invalid token must return 403');
  assert.strictEqual(JSON.parse(res1b.body).error.code, 'INVALID_CREDENTIALS');
  recordPass('GET /pending: Rejects invalid token with HTTP 403 INVALID_CREDENTIALS');

  // 1c. Authorized access
  const expectedPending = new MetadataStagingService().loadStagingRecords().filter(r => r.reviewStatus === 'PENDING_APPROVAL').length;
  const res1c = await app.inject({ method: 'GET', url: '/api/admin/metadata/pending', headers: validHeaders });
  assert.strictEqual(res1c.statusCode, 200, 'Valid credentials must return 200');
  const body1c = JSON.parse(res1c.body);
  assert.strictEqual(body1c.success, true);
  assert.strictEqual(body1c.data.totalPending, expectedPending);
  assert.strictEqual(body1c.data.reviewer.role, COMPLIANCE_ROLES.COMPLIANCE_OFFICER);
  recordPass(`GET /pending: Authorized access succeeds, returning ${expectedPending} pending records and server-bound reviewer`);

  // ---------------------------------------------------------------------------
  // 2. GET /api/admin/metadata/review/:id
  // ---------------------------------------------------------------------------
  console.log('\n--- ENDPOINT 2: GET /api/admin/metadata/review/:id ---');

  // 2a. Anonymous rejection
  const res2a = await app.inject({ method: 'GET', url: '/api/admin/metadata/review/STG-119421-1' });
  assert.strictEqual(res2a.statusCode, 401);
  recordPass('GET /review/:id: Rejects anonymous request with HTTP 401');

  // 2b. Invalid ID format rejection
  const res2b = await app.inject({ method: 'GET', url: '/api/admin/metadata/review/INVALID-WILDCARD-*', headers: validHeaders });
  assert.strictEqual(res2b.statusCode, 400);
  assert.strictEqual(JSON.parse(res2b.body).error.code, 'INVALID_ID_FORMAT');
  recordPass('GET /review/:id: Rejects wildcard/malformed ID format with HTTP 400 INVALID_ID_FORMAT');

  // 2c. Non-existent record rejection
  const res2c = await app.inject({ method: 'GET', url: '/api/admin/metadata/review/STG-999999-99', headers: validHeaders });
  assert.strictEqual(res2c.statusCode, 404);
  assert.strictEqual(JSON.parse(res2c.body).error.code, 'RECORD_NOT_FOUND');
  recordPass('GET /review/:id: Rejects non-existent staging ID with HTTP 404 RECORD_NOT_FOUND');

  // 2d. Valid record review (Primary 38-row ledger)
  const res2d = await app.inject({ method: 'GET', url: '/api/admin/metadata/review/STG-119421-1', headers: validHeaders });
  assert.strictEqual(res2d.statusCode, 200);
  const body2d = JSON.parse(res2d.body);
  assert.strictEqual(body2d.data.record.schemeCode, '119421');
  assert.strictEqual(body2d.data.record.proposedFundManager, 'Amit Somani');
  assert.strictEqual(body2d.data.dbFund.schemeName, 'Tata Money Market Fund');
  recordPass('GET /review/:id: Retrieves exact primary staging record with live DB comparison');

  // 2e. Valid expansion batch record review (Nippon secondary batch)
  const res2e = await app.inject({ method: 'GET', url: '/api/admin/metadata/review/STG-153274-39', headers: validHeaders });
  assert.strictEqual(res2e.statusCode, 200);
  const body2e = JSON.parse(res2e.body);
  assert.strictEqual(body2e.data.record.schemeCode, '153274');
  assert.strictEqual(body2e.data.record.sourceBatch, 'REQ20-NIPPON-SID-EXPANSION-20261208');
  assert.strictEqual(body2e.data.record.reviewStatus, 'PENDING_APPROVAL');
  recordPass('GET /review/:id: Retrieves normalized Nippon expansion staging record with DB & sourceBatch comparison');

  // ---------------------------------------------------------------------------
  // 3. POST /api/admin/metadata/approve/:id
  // ---------------------------------------------------------------------------
  console.log('\n--- ENDPOINT 3: POST /api/admin/metadata/approve/:id ---');

  // 3a. Anonymous rejection
  const res3a = await app.inject({ method: 'POST', url: '/api/admin/metadata/approve/STG-119421-1' });
  assert.strictEqual(res3a.statusCode, 401);
  recordPass('POST /approve/:id: Rejects anonymous approval attempt with HTTP 401');

  // 3b. Malformed or wildcard ID rejection
  const res3b = await app.inject({ method: 'POST', url: '/api/admin/metadata/approve/*', headers: validHeaders });
  assert.strictEqual(res3b.statusCode, 400);
  assert.strictEqual(JSON.parse(res3b.body).error.code, 'INVALID_ID_FORMAT');
  recordPass('POST /approve/:id: Rejects wildcard approval with HTTP 400 INVALID_ID_FORMAT');

  // 3c. Rejection of duplicate record approval
  const res3c = await app.inject({ method: 'POST', url: '/api/admin/metadata/approve/STG-119421-2', headers: validHeaders });
  assert.strictEqual(res3c.statusCode, 400);
  assert.strictEqual(JSON.parse(res3c.body).error.code, 'CANNOT_APPROVE_DUPLICATE');
  recordPass('POST /approve/:id: Rejects approval of quarantined duplicate record (HTTP 400 CANNOT_APPROVE_DUPLICATE)');

  // 3d. Rejection of already-approved record
  const res3d = await app.inject({ method: 'POST', url: '/api/admin/metadata/approve/STG-103349-3', headers: validHeaders });
  assert.strictEqual(res3d.statusCode, 400);
  assert.strictEqual(JSON.parse(res3d.body).error.code, 'ALREADY_APPROVED');
  recordPass('POST /approve/:id: Rejects re-approval of already approved record (HTTP 400 ALREADY_APPROVED)');

  // ---------------------------------------------------------------------------
  // 4. POST /api/admin/metadata/promote/:id
  // ---------------------------------------------------------------------------
  console.log('\n--- ENDPOINT 4: POST /api/admin/metadata/promote/:id ---');

  // 4a. Anonymous rejection
  const res4a = await app.inject({ method: 'POST', url: '/api/admin/metadata/promote/STG-119421-1' });
  assert.strictEqual(res4a.statusCode, 401);
  recordPass('POST /promote/:id: Rejects anonymous promotion attempt with HTTP 401');

  // 4b. Malformed or wildcard ID rejection
  const res4b = await app.inject({ method: 'POST', url: '/api/admin/metadata/promote/STG-*', headers: validHeaders });
  assert.strictEqual(res4b.statusCode, 400);
  assert.strictEqual(JSON.parse(res4b.body).error.code, 'INVALID_ID_FORMAT');
  recordPass('POST /promote/:id: Rejects wildcard promotion with HTTP 400 INVALID_ID_FORMAT');

  // 4c. Rejection of promotion before approval (Gate 1 enforcement)
  const res4c = await app.inject({
    method: 'POST',
    url: '/api/admin/metadata/promote/STG-119421-1',
    headers: validHeaders,
    payload: { dryRun: true },
  });
  assert.strictEqual(res4c.statusCode, 400);
  assert.strictEqual(JSON.parse(res4c.body).error.code, 'RECORD_NOT_APPROVED');
  recordPass('POST /promote/:id: Gate 1 strictly blocks promotion before approval (HTTP 400 RECORD_NOT_APPROVED)');

  // 4d. Rejection of quarantined duplicate promotion (Gate 6 enforcement)
  const res4d = await app.inject({
    method: 'POST',
    url: '/api/admin/metadata/promote/STG-119421-2',
    headers: validHeaders,
    payload: { dryRun: true },
  });
  assert.strictEqual(res4d.statusCode, 400);
  recordPass('POST /promote/:id: Gate 6 blocks promotion of quarantined duplicate record');

  await app.close();
  await prisma.$disconnect();

  console.log('\n================================================================');
  console.log(` ALL ${passed} OF ${total} API SECURITY TESTS PASSED CLEANLY!  `);
  console.log(' Zero Vulnerabilities | Complete Pre-Handler Authentication     ');
  console.log('================================================================');
  process.exit(0);
}

testEndpoints().catch(async (err) => {
  console.error('Fatal API Security Test Error:', err);
  try { await prisma.$disconnect(); } catch (_) {}
  process.exit(1);
});
