import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import Fastify from 'fastify';
import { verifyComplianceAuth, requireComplianceRole } from '../src/utils/rbac.js';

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

function makeSignedToken(payload, secret) {
  const body = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', secret).update(`rv1.${body}`).digest('hex');
  return `rv1.${body}.${sig}`;
}

async function main() {
  const saved = {
    COMPLIANCE_API_KEY: process.env.COMPLIANCE_API_KEY,
    ADMIN_API_KEY: process.env.ADMIN_API_KEY,
    COMPLIANCE_OFFICER_ID: process.env.COMPLIANCE_OFFICER_ID,
    COMPLIANCE_OFFICER_NAME: process.env.COMPLIANCE_OFFICER_NAME,
  };

  try {
    const secret = 'task6-test-secret';
    process.env.COMPLIANCE_API_KEY = secret;
    delete process.env.ADMIN_API_KEY;

    await test('1. Fails closed (SERVER_AUTH_NOT_CONFIGURED) when officer ID/name unset', () => {
      delete process.env.COMPLIANCE_OFFICER_ID;
      delete process.env.COMPLIANCE_OFFICER_NAME;
      const res = verifyComplianceAuth({ headers: { authorization: `Bearer ${secret}` } });
      assert.equal(res.verified, false);
      assert.equal(res.error, 'SERVER_AUTH_NOT_CONFIGURED');
    });

    await test('2. Fails closed when COMPLIANCE_OFFICER_NAME is whitespace', () => {
      process.env.COMPLIANCE_OFFICER_ID = 'officer-101';
      process.env.COMPLIANCE_OFFICER_NAME = '   ';
      const res = verifyComplianceAuth({ headers: { authorization: `Bearer ${secret}` } });
      assert.equal(res.verified, false);
      assert.equal(res.error, 'SERVER_AUTH_NOT_CONFIGURED');
    });

    await test('3. Pre-handler returns HTTP 403 when officer identity missing', async () => {
      delete process.env.COMPLIANCE_OFFICER_ID;
      delete process.env.COMPLIANCE_OFFICER_NAME;
      const app = Fastify({ logger: false });
      app.get('/protected', { preHandler: requireComplianceRole }, async () => ({ ok: true }));
      await app.ready();
      const res = await app.inject({
        method: 'GET',
        url: '/protected',
        headers: { authorization: `Bearer ${secret}` },
      });
      await app.close();
      assert.equal(res.statusCode, 403);
      assert.equal(res.json().error.code, 'SERVER_AUTH_NOT_CONFIGURED');
    });

    process.env.COMPLIANCE_OFFICER_ID = 'officer-101';
    process.env.COMPLIANCE_OFFICER_NAME = 'Designated Compliance Officer';

    await test('4. Signed rv1 token: rejects expired token', () => {
      const expired = makeSignedToken({ jti: 'jti-exp-1', sub: 'officer-101', exp: Math.floor(Date.now() / 1000) - 60 }, secret);
      const res = verifyComplianceAuth({ headers: { 'x-review-token': expired } });
      assert.equal(res.verified, false);
      assert.equal(res.error, 'REVIEW_TOKEN_EXPIRED');
    });

    await test('5. Signed rv1 token: rejects mismatched sub reviewer identity', () => {
      const wrongSub = makeSignedToken({ jti: 'jti-sub-1', sub: 'imposter', exp: Math.floor(Date.now() / 1000) + 300 }, secret);
      const res = verifyComplianceAuth({ headers: { 'x-review-token': wrongSub } });
      assert.equal(res.verified, false);
      assert.equal(res.error, 'REVIEWER_ID_MISMATCH');
    });

    await test('6. Signed rv1 token: accepts valid token once and blocks replay', () => {
      const jti = `jti-replay-${Date.now()}`;
      const valid = makeSignedToken({ jti, sub: 'officer-101', exp: Math.floor(Date.now() / 1000) + 300 }, secret);
      const first = verifyComplianceAuth({ headers: { 'x-review-token': valid } });
      assert.equal(first.verified, true);
      assert.equal(first.user.id, 'officer-101');
      assert.equal(first.user.tokenId, jti);

      const second = verifyComplianceAuth({ headers: { 'x-review-token': valid } });
      assert.equal(second.verified, false);
      assert.equal(second.error, 'REVIEW_TOKEN_REPLAYED');
    });

    await test('7. Signed rv1 token: rejects tampered payload/signature', () => {
      const valid = makeSignedToken({ jti: 'jti-tamp-1', sub: 'officer-101', exp: Math.floor(Date.now() / 1000) + 300 }, secret);
      const tampered = valid.slice(0, -1) + (valid.endsWith('0') ? '1' : '0');
      const res = verifyComplianceAuth({ headers: { 'x-review-token': tampered } });
      assert.equal(res.verified, false);
      assert.equal(res.error, 'INVALID_CREDENTIALS');
    });
  } finally {
    for (const [k, v] of Object.entries(saved)) {
      if (v === undefined) delete process.env[k];
      else process.env[k] = v;
    }
  }

  console.log(`\nSummary: ${passed} passed, ${failed} failed`);
  if (failed > 0) process.exit(1);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
