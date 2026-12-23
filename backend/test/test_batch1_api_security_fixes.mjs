import assert from 'node:assert/strict';
import { buildApp } from '../src/app.js';
import { verifyComplianceAuth } from '../src/utils/rbac.js';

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

async function main() {
  const prevKey = process.env.COMPLIANCE_API_KEY;
  process.env.COMPLIANCE_API_KEY = 'batch1-unit-test-secret-key';
  const app = await buildApp({ logger: false });
  await app.ready();

  try {
    // 1. CORS restricts unauthorized external origin while allowing localhost
    await test('1. CORS allows localhost and rejects arbitrary untrusted origin', async () => {
      const okRes = await app.inject({
        method: 'OPTIONS',
        url: '/api/health',
        headers: {
          origin: 'http://localhost:5173',
          'access-control-request-method': 'GET',
        },
      });
      assert.equal(okRes.headers['access-control-allow-origin'], 'http://localhost:5173');

      const badRes = await app.inject({
        method: 'OPTIONS',
        url: '/api/health',
        headers: {
          origin: 'https://evil.example.com',
          'access-control-request-method': 'GET',
        },
      });
      assert.equal(badRes.headers['access-control-allow-origin'], undefined);
    });

    // 2. RBAC supports case-insensitive Bearer scheme and rejects invalid token
    await test('2. RBAC parses Bearer case-insensitively and fails closed on bad token', async () => {
      const ok = verifyComplianceAuth({ headers: { authorization: 'bearer batch1-unit-test-secret-key' } });
      assert.equal(ok.verified, true);
      assert.equal(ok.user.role, 'COMPLIANCE_OFFICER');

      const bad = verifyComplianceAuth({ headers: { authorization: 'Bearer wrong-token' } });
      assert.equal(bad.verified, false);
      assert.equal(bad.error, 'INVALID_CREDENTIALS');
    });

    // 3. GET /api/funds validates array sort_by and invalid portfolio_status
    await test('3. GET /api/funds returns 400 on duplicate array sort_by and invalid portfolio_status', async () => {
      const r1 = await app.inject({ method: 'GET', url: '/api/funds?sort_by=aum&sort_by=nav' });
      assert.equal(r1.statusCode, 400);

      const r2 = await app.inject({ method: 'GET', url: '/api/funds?portfolio_status=INVALID_ENUM' });
      assert.equal(r2.statusCode, 400);
    });

    // 4. GET /api/securities validates page, limit, asset_type, sort_by, sort_order
    await test('4. GET /api/securities rejects invalid query params with 400', async () => {
      assert.equal((await app.inject({ method: 'GET', url: '/api/securities?page=0' })).statusCode, 400);
      assert.equal((await app.inject({ method: 'GET', url: '/api/securities?limit=999' })).statusCode, 400);
      assert.equal((await app.inject({ method: 'GET', url: '/api/securities?asset_type=CRYPTO' })).statusCode, 400);
      assert.equal((await app.inject({ method: 'GET', url: '/api/securities?sort_by=bogus' })).statusCode, 400);
      assert.equal((await app.inject({ method: 'GET', url: '/api/securities?sort_order=sideways' })).statusCode, 400);
    });

    // 5. GET /api/sync-logs validates status enum and page parameter
    await test('5. GET /api/sync-logs rejects invalid status enum and page parameter', async () => {
      assert.equal((await app.inject({ method: 'GET', url: '/api/sync-logs?status=BOGUS' })).statusCode, 400);
      assert.equal((await app.inject({ method: 'GET', url: '/api/sync-logs?page=-1' })).statusCode, 400);
    });

    // 6. POST /api/admin/metadata/reject/:id enforces auth, ID format, and mandatory reason
    await test('6. POST /api/admin/metadata/reject/:id enforces auth, ID format, and mandatory reason', async () => {
      const unauth = await app.inject({ method: 'POST', url: '/api/admin/metadata/reject/STG-122639-1', payload: { reason: 'x' } });
      assert.equal(unauth.statusCode, 401);

      const badId = await app.inject({
        method: 'POST',
        url: '/api/admin/metadata/reject/ALL',
        headers: { authorization: 'Bearer batch1-unit-test-secret-key' },
        payload: { reason: 'test' },
      });
      assert.equal(badId.statusCode, 400);
      assert.equal(badId.json().error.code, 'INVALID_ID_FORMAT');

      const noReason = await app.inject({
        method: 'POST',
        url: '/api/admin/metadata/reject/STG-122639-1',
        headers: { authorization: 'Bearer batch1-unit-test-secret-key' },
        payload: { reason: '   ' },
      });
      assert.equal(noReason.statusCode, 400);
      assert.equal(noReason.json().error.code, 'REJECTION_REASON_REQUIRED');
    });

    // 7. RBAC fails closed when COMPLIANCE_API_KEY and ADMIN_API_KEY are unset
    await test('7. RBAC fails closed when no server secret is configured', async () => {
      const oldAdmin = process.env.ADMIN_API_KEY;
      delete process.env.COMPLIANCE_API_KEY;
      delete process.env.ADMIN_API_KEY;
      const res = verifyComplianceAuth({ headers: { authorization: 'Bearer anything' } });
      assert.equal(res.verified, false);
      assert.equal(res.error, 'SERVER_AUTH_NOT_CONFIGURED');
      if (oldAdmin !== undefined) process.env.ADMIN_API_KEY = oldAdmin;
    });
  } finally {
    if (prevKey === undefined) delete process.env.COMPLIANCE_API_KEY;
    else process.env.COMPLIANCE_API_KEY = prevKey;
    await app.close();
  }

  console.log(`\nSummary: ${passed} passed, ${failed} failed`);
  if (failed > 0) process.exit(1);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
