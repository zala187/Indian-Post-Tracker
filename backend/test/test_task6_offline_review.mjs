import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import Fastify from 'fastify';
import adminMetadataRoutes from '../src/routes/adminMetadata.js';
import {
  OfflineReviewImportService,
  signOfflineReviewPacket,
} from '../src/services/staging/offlineReviewImportService.js';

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

function createTempStagingMock(initialRecords) {
  const records = JSON.parse(JSON.stringify(initialRecords));
  return {
    loadStagingRecords: () => JSON.parse(JSON.stringify(records)),
    reviewRecord: (id, decision, reviewer, notes) => {
      const rec = records.find((r) => r.id === id);
      if (!rec) throw new Error(`Not found: ${id}`);
      rec.reviewStatus = decision;
      rec.reviewedBy = reviewer;
      rec.reviewedAt = new Date().toISOString();
      rec.reviewNotes = notes;
      return JSON.parse(JSON.stringify(rec));
    },
  };
}

async function main() {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'req20-offline-'));
  const replayPath = path.join(tmpDir, 'replay.json');
  const prevKey = process.env.COMPLIANCE_API_KEY;
  const prevHmac = process.env.COMPLIANCE_HMAC_SECRET;
  const prevOfficer = process.env.COMPLIANCE_OFFICER_ID;
  const prevOfficerName = process.env.COMPLIANCE_OFFICER_NAME;

  try {
    const sampleRecords = [
      { id: 'STG-119421-1', schemeCode: '119421', reviewStatus: 'PENDING_APPROVAL', isDuplicate: false },
      { id: 'STG-152137-7', schemeCode: '152137', reviewStatus: 'PENDING_APPROVAL', isDuplicate: false },
    ];

    await test('1. Unconfigured COMPLIANCE_API_KEY fails closed on offline-review route', async () => {
      delete process.env.COMPLIANCE_API_KEY;
      const app = Fastify({ logger: false });
      await app.register(adminMetadataRoutes, { prefix: '/api' });
      await app.ready();
      try {
        const res = await app.inject({
          method: 'POST',
          url: '/api/admin/metadata/offline-review',
          headers: { authorization: 'Bearer any-key' },
          payload: {},
        });
        assert.equal(res.statusCode, 403);
        assert.equal(res.json().error.code, 'SERVER_AUTH_NOT_CONFIGURED');
      } finally {
        await app.close();
      }
    });

    await test('2. Unauthorized and invalid API key rejected on offline-review route (401/403)', async () => {
      process.env.COMPLIANCE_API_KEY = 'task6-offline-secret-key';
      process.env.COMPLIANCE_OFFICER_ID = 'officer-verified-01';
      process.env.COMPLIANCE_OFFICER_NAME = 'Test Compliance Officer';
      const app = Fastify({ logger: false });
      await app.register(adminMetadataRoutes, { prefix: '/api' });
      await app.ready();
      try {
        const anon = await app.inject({ method: 'POST', url: '/api/admin/metadata/offline-review', payload: {} });
        assert.equal(anon.statusCode, 401);
        const bad = await app.inject({
          method: 'POST',
          url: '/api/admin/metadata/offline-review',
          headers: { authorization: 'Bearer wrong-key' },
          payload: {},
        });
        assert.equal(bad.statusCode, 403);
        assert.equal(bad.json().error.code, 'INVALID_CREDENTIALS');
      } finally {
        await app.close();
      }
    });

    process.env.COMPLIANCE_API_KEY = 'task6-offline-secret-key';
    process.env.COMPLIANCE_HMAC_SECRET = 'task6-dedicated-hmac-signing-secret';
    process.env.COMPLIANCE_OFFICER_ID = 'officer-verified-01';
    process.env.COMPLIANCE_OFFICER_NAME = 'Test Compliance Officer';
    const authUser = { id: 'officer-verified-01', role: 'COMPLIANCE_OFFICER', verified: true };
    const now = new Date('2026-12-20T12:00:00Z');

    await test('3. Invalid HMAC signature is rejected', () => {
      const svc = new OfflineReviewImportService(createTempStagingMock(sampleRecords), { replayLedgerPath: replayPath });
      const packet = {
        packetId: 'PKT-BAD-SIG',
        reviewerId: 'officer-verified-01',
        issuedAt: '2026-12-20T11:55:00Z',
        expiresAt: '2026-12-20T13:00:00Z',
        decisions: [{ stagingId: 'STG-119421-1', decision: 'APPROVED', notes: 'OK' }],
        hmacSignature: 'f'.repeat(64),
      };
      assert.throws(() => svc.importSignedPacket(packet, authUser, { now }), (e) => e.code === 'INVALID_HMAC_SIGNATURE');
    });

    await test('4. Expired and future-issued packets are rejected', () => {
      const svc = new OfflineReviewImportService(createTempStagingMock(sampleRecords), { replayLedgerPath: replayPath });
      const expired = {
        packetId: 'PKT-EXP',
        reviewerId: 'officer-verified-01',
        issuedAt: '2026-12-20T10:00:00Z',
        expiresAt: '2026-12-20T11:00:00Z',
        decisions: [{ stagingId: 'STG-119421-1', decision: 'APPROVED', notes: 'OK' }],
      };
      expired.hmacSignature = signOfflineReviewPacket(expired, process.env.COMPLIANCE_HMAC_SECRET);
      assert.throws(() => svc.importSignedPacket(expired, authUser, { now }), (e) => e.code === 'PACKET_EXPIRED');

      const future = {
        packetId: 'PKT-FUT',
        reviewerId: 'officer-verified-01',
        issuedAt: '2026-12-20T12:15:00Z',
        expiresAt: '2026-12-20T14:00:00Z',
        decisions: [{ stagingId: 'STG-119421-1', decision: 'APPROVED', notes: 'OK' }],
      };
      future.hmacSignature = signOfflineReviewPacket(future, process.env.COMPLIANCE_HMAC_SECRET);
      assert.throws(() => svc.importSignedPacket(future, authUser, { now }), (e) => e.code === 'FUTURE_ISSUED_PACKET');
    });

    await test('5. Mismatched reviewerId and HOLD_SOURCE_CONFLICT approval are rejected', () => {
      const svc = new OfflineReviewImportService(createTempStagingMock(sampleRecords), { replayLedgerPath: replayPath });
      const wrongRev = {
        packetId: 'PKT-WRONG-REV',
        reviewerId: 'impersonator-99',
        issuedAt: '2026-12-20T11:55:00Z',
        expiresAt: '2026-12-20T13:00:00Z',
        decisions: [{ stagingId: 'STG-119421-1', decision: 'APPROVED', notes: 'OK' }],
      };
      wrongRev.hmacSignature = signOfflineReviewPacket(wrongRev, process.env.COMPLIANCE_HMAC_SECRET);
      assert.throws(() => svc.importSignedPacket(wrongRev, authUser, { now }), (e) => e.code === 'REVIEWER_ID_MISMATCH');

      const conflictApprove = {
        packetId: 'PKT-CONFLICT',
        reviewerId: 'officer-verified-01',
        issuedAt: '2026-12-20T11:55:00Z',
        expiresAt: '2026-12-20T13:00:00Z',
        decisions: [{ stagingId: 'STG-152137-7', decision: 'APPROVED', notes: 'Force approve' }],
      };
      conflictApprove.hmacSignature = signOfflineReviewPacket(conflictApprove, process.env.COMPLIANCE_HMAC_SECRET);
      assert.throws(() => svc.importSignedPacket(conflictApprove, authUser, { now }), (e) => e.code === 'CANNOT_APPROVE_CONFLICT_OR_MISMATCH');
    });

    await test('6. Valid signed packet applies on isolated fixture and blocks replay', () => {
      const stagingMock = createTempStagingMock(sampleRecords);
      const svc = new OfflineReviewImportService(stagingMock, { replayLedgerPath: replayPath });
      const valid = {
        packetId: 'PKT-VALID-01',
        reviewerId: 'officer-verified-01',
        issuedAt: '2026-12-20T11:55:00Z',
        expiresAt: '2026-12-20T13:00:00Z',
        decisions: [{ stagingId: 'STG-119421-1', decision: 'APPROVED', notes: 'Verified SID' }],
      };
      valid.hmacSignature = signOfflineReviewPacket(valid, process.env.COMPLIANCE_HMAC_SECRET);
      const res = svc.importSignedPacket(valid, authUser, { now });
      assert.equal(res.appliedCount, 1);
      assert.equal(res.applied[0].reviewStatus, 'APPROVED');

      assert.throws(() => svc.importSignedPacket(valid, authUser, { now }), (e) => e.code === 'PACKET_REPLAY_REJECTED');
    });

    await test('7. GET /api/admin/metadata/export returns JSON and CSV with 19 pending records and fails closed without auth', async () => {
      const app = Fastify({ logger: false });
      await app.register(adminMetadataRoutes, { prefix: '/api' });
      await app.ready();
      try {
        const unauth = await app.inject({ method: 'GET', url: '/api/admin/metadata/export' });
        assert.equal(unauth.statusCode, 401);

        const jsonRes = await app.inject({
          method: 'GET',
          url: '/api/admin/metadata/export?format=json',
          headers: { authorization: `Bearer ${process.env.COMPLIANCE_API_KEY}` },
        });
        assert.equal(jsonRes.statusCode, 200);
        assert.equal(jsonRes.json().data.totalPending, 19);

        const csvRes = await app.inject({
          method: 'GET',
          url: '/api/admin/metadata/export?format=csv',
          headers: { authorization: `Bearer ${process.env.COMPLIANCE_API_KEY}` },
        });
        assert.equal(csvRes.statusCode, 200);
        assert.ok(csvRes.body.includes('STG-152137-7'));
      } finally {
        await app.close();
      }
    });
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
    if (prevKey === undefined) delete process.env.COMPLIANCE_API_KEY;
    else process.env.COMPLIANCE_API_KEY = prevKey;
    if (prevHmac === undefined) delete process.env.COMPLIANCE_HMAC_SECRET;
    else process.env.COMPLIANCE_HMAC_SECRET = prevHmac;
    if (prevOfficer === undefined) delete process.env.COMPLIANCE_OFFICER_ID;
    else process.env.COMPLIANCE_OFFICER_ID = prevOfficer;
    if (prevOfficerName === undefined) delete process.env.COMPLIANCE_OFFICER_NAME;
    else process.env.COMPLIANCE_OFFICER_NAME = prevOfficerName;
  }

  console.log(`\nSummary: ${passed} passed, ${failed} failed`);
  if (failed > 0) process.exit(1);
}

main();
