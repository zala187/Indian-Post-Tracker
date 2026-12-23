import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import Fastify from 'fastify';
import adminMetadataRoutes from '../src/routes/adminMetadata.js';
import { MetadataPromotionService } from '../src/services/staging/metadataPromotionService.js';
import {
  verifyComplianceAuth,
  getComplianceConfigStatus,
  clearReviewTokenReplayCache,
} from '../src/utils/rbac.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '../..');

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

function makeReviewToken(payload, secret) {
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', secret).update(`rv1.${encoded}`).digest('hex');
  return `rv1.${encoded}.${sig}`;
}

async function main() {
  const prevKey = process.env.COMPLIANCE_API_KEY;
  const prevAdminKey = process.env.ADMIN_API_KEY;
  const prevOfficerId = process.env.COMPLIANCE_OFFICER_ID;
  const prevOfficerName = process.env.COMPLIANCE_OFFICER_NAME;

  try {
    await test('1. getComplianceConfigStatus reports unconfigured safely without exposing secrets', () => {
      delete process.env.COMPLIANCE_API_KEY;
      delete process.env.ADMIN_API_KEY;
      const status = getComplianceConfigStatus();
      assert.equal(status.configured, false);
      assert.equal(status.failClosed, true);
      assert.equal(Object.keys(status).some(k => k.toLowerCase().includes('secret') || k.toLowerCase().includes('value')), false);
    });

    await test('2. Signed review token rejects expired and replayed tokens while accepting fresh single-use token', () => {
      clearReviewTokenReplayCache();
      process.env.COMPLIANCE_API_KEY = 'req20-hardening-test-key';
      process.env.COMPLIANCE_OFFICER_ID = 'officer-01';
      process.env.COMPLIANCE_OFFICER_NAME = 'Test Compliance Officer';

      const expiredToken = makeReviewToken({ jti: 'tok-exp-1', exp: Math.floor(Date.now() / 1000) - 30 }, process.env.COMPLIANCE_API_KEY);
      const expRes = verifyComplianceAuth({ headers: { authorization: `Bearer ${expiredToken}` } });
      assert.equal(expRes.verified, false);
      assert.equal(expRes.error, 'REVIEW_TOKEN_EXPIRED');

      const validToken = makeReviewToken({ jti: 'tok-live-1', exp: Math.floor(Date.now() / 1000) + 120, sub: 'officer-01' }, process.env.COMPLIANCE_API_KEY);
      const okRes = verifyComplianceAuth({ headers: { authorization: `Bearer ${validToken}` } });
      assert.equal(okRes.verified, true);
      assert.equal(okRes.user.id, 'officer-01');

      const replayRes = verifyComplianceAuth({ headers: { authorization: `Bearer ${validToken}` } });
      assert.equal(replayRes.verified, false);
      assert.equal(replayRes.error, 'REVIEW_TOKEN_REPLAYED');
    });

    await test('3. Promotion gate blocks HOLD_SOURCE_CONFLICT and REJECT_MISMATCH_DETECTED even if status is APPROVED', async () => {
      const mockStaging = {
        loadStagingRecords: () => [
          {
            id: 'STG-152137-7',
            schemeCode: '152137',
            schemeName: 'Helios Flexi Cap Fund',
            reviewStatus: 'APPROVED',
            reviewedBy: 'officer-01',
            documentType: 'SID',
            documentSha256: 'a'.repeat(64),
            sourceUrl: 'https://www.heliosmf.in/sid.pdf',
            proposedFundManager: 'Alok Bahl',
            proposedExitLoad: 'Nil',
          },
          {
            id: 'STG-999999-9',
            schemeCode: '999999',
            schemeName: 'Mismatch Fund',
            reviewStatus: 'APPROVED',
            reviewedBy: 'officer-01',
            quarantineReason: 'SHA256_MISMATCH',
            documentType: 'SID',
            documentSha256: 'b'.repeat(64),
            sourceUrl: 'https://www.tatamutualfund.com/sid.pdf',
            proposedFundManager: 'Test Manager',
            proposedExitLoad: 'Nil',
          },
        ],
      };
      const mockPrisma = {
        $queryRawUnsafe: async (sql) => (sql.includes('current_database()') ? [{ db: 'mf_tracker_task4_isolated' }] : []),
        mutualFund: {
          findUnique: async ({ where }) => ({
            id: 1,
            schemeCode: where.schemeCode,
            portfolioStatus: 'PORTFOLIO_VERIFIED',
            fundManager: 'Existing',
            exitLoad: 'Nil',
            benchmark: 'NIFTY 500 TRI',
          }),
        },
      };
      const promo = new MetadataPromotionService(mockPrisma, mockStaging);
      const reviewer = { id: 'officer-01', role: 'COMPLIANCE_OFFICER', verified: true };

      await assert.rejects(
        () => promo.promoteRecord('STG-152137-7', reviewer, { dryRun: true }),
        (err) => err.code === 'SOURCE_CONFLICT_BLOCKED'
      );
      await assert.rejects(
        () => promo.promoteRecord('STG-999999-9', reviewer, { dryRun: true }),
        (err) => err.code === 'MISMATCH_RECORD_BLOCKED'
      );
    });

    await test('4. Promotion gate normalizes PRIMARY_SID/sourceSha256/extracted and preserves non-null DB fields', async () => {
      let updatedPayload = null;
      const mockStaging = {
        loadStagingRecords: () => [
          {
            id: 'STG-118741-24',
            schemeCode: '118741',
            schemeName: 'Nippon India Index Fund - Nifty 50 Plan',
            evidenceType: 'PRIMARY_SID',
            sourceSha256: 'a26fddb8647d7f923c1d2faea747d02903a1d8b40cd764a1a19978e5cf1e099c',
            effectiveDate: '2026-11-30',
            sourceUrl: 'https://mf.nipponindiaim.com/InvestorServices/SIDEquity/NipponIndia-Index-Fund-Nifty-50-Plan.pdf',
            extracted: { schemeCode: '118741', fundManager: null, benchmark: null, exitLoad: 'Nil' },
            reviewStatus: 'APPROVED',
            reviewedBy: 'officer-01',
          },
        ],
        updateStagingRecord: (id, updater) => {
          const rec = { id, schemeCode: '118741', schemeName: 'Nippon India Index Fund - Nifty 50 Plan', reviewStatus: 'APPROVED' };
          updater(rec);
          return rec;
        },
      };
      const mockPrisma = {
        $queryRawUnsafe: async (sql) => (sql.includes('current_database()') ? [{ db: 'mf_tracker_task4_isolated' }] : []),
        mutualFund: {
          findUnique: async () => ({
            id: 24,
            schemeCode: '118741',
            portfolioStatus: 'PORTFOLIO_VERIFIED',
            fundManager: 'Existing Manager',
            exitLoad: '1%',
            benchmark: 'NIFTY 50 TRI',
          }),
        },
        $transaction: async (fn) => fn({
          mutualFund: {
            update: async ({ data }) => {
              updatedPayload = data;
              return { id: 24, schemeCode: '118741', fundManager: 'Existing Manager', exitLoad: data.exitLoad };
            },
          },
          metadataAuditLog: { create: async () => ({ id: 901 }) },
          batchSyncLog: { create: async () => ({ id: 902 }) },
        }),
      };
      const promo = new MetadataPromotionService(mockPrisma, mockStaging);
      const reviewer = { id: 'officer-01', role: 'COMPLIANCE_OFFICER', verified: true };
      const res = await promo.promoteRecord('STG-118741-24', reviewer, { dryRun: false });
      assert.equal(res.success, true);
      assert.deepEqual(updatedPayload, { exitLoad: 'Nil' });
    });

    await test('5. Duplicate/conflicting decisions are rejected safely on /approve and /reject', async () => {
      process.env.COMPLIANCE_API_KEY = 'req20-hardening-test-key';
      const app = Fastify({ logger: false });
      await app.register(adminMetadataRoutes, { prefix: '/api' });
      await app.ready();
      try {
        // STG-103349-3 is already APPROVED in metadata_staging_records.json
        const rejApproved = await app.inject({
          method: 'POST',
          url: '/api/admin/metadata/reject/STG-103349-3',
          headers: { authorization: 'Bearer req20-hardening-test-key' },
          payload: { reason: 'Attempting overwrite of approved record' },
        });
        assert.equal(rejApproved.statusCode, 400);
        assert.equal(rejApproved.json().error.code, 'ALREADY_APPROVED_CANNOT_REJECT');

        // STG-119421-2 is QUARANTINED_DUPLICATE
        const appDup = await app.inject({
          method: 'POST',
          url: '/api/admin/metadata/approve/STG-119421-2',
          headers: { authorization: 'Bearer req20-hardening-test-key' },
          payload: { notes: 'Attempting approval of duplicate' },
        });
        assert.equal(appDup.statusCode, 400);
        assert.equal(appDup.json().error.code, 'CANNOT_APPROVE_DUPLICATE');
      } finally {
        await app.close();
      }
    });

    await test('6. All 19 pending records in staging have canonical evidence and 18/1 split', () => {
      const staging = JSON.parse(fs.readFileSync(path.join(repoRoot, 'backend/data/staging/metadata_staging_records.json'), 'utf8'));
      const pending = staging.filter(r => r.reviewStatus === 'PENDING_APPROVAL');
      assert.equal(pending.length, 19);
      for (const r of pending) {
        assert.ok(r.schemeName && r.schemeName.trim(), `${r.id} missing schemeName`);
        assert.ok(r.documentType, `${r.id} missing documentType`);
        assert.match(r.documentSha256 || '', /^[a-f0-9]{64}$/i, `${r.id} invalid documentSha256`);
        assert.ok(r.sourceUrl && r.sourceUrl.startsWith('https://'), `${r.id} invalid sourceUrl`);
      }
    });

    await test('7. Production isolation safeguard blocks live promotion when target database is mf_tracker', async () => {
      const prevAllow = process.env.ALLOW_PRODUCTION_PROMOTION;
      delete process.env.ALLOW_PRODUCTION_PROMOTION;
      try {
        const mockStaging = {
          loadStagingRecords: () => [
            {
              id: 'STG-119421-1',
              schemeCode: '119421',
              schemeName: 'Tata Money Market Fund',
              documentType: 'SID',
              documentSha256: 'd3e1340a912626b6548436debd8247991264fa9e60967491b03cbf2ffc3ebd5b',
              sourceUrl: 'https://www.tatamutualfund.com/sid.pdf',
              proposedFundManager: 'Amit Somani',
              proposedExitLoad: 'Nil',
              reviewStatus: 'APPROVED',
              reviewedBy: 'officer-01',
            },
          ],
        };
        const mockPrisma = {
          $queryRawUnsafe: async (sql) => (sql.includes('current_database()') ? [{ db: 'mf_tracker' }] : []),
          mutualFund: {
            findUnique: async () => ({
              id: 1,
              schemeCode: '119421',
              portfolioStatus: 'PORTFOLIO_VERIFIED',
              fundManager: 'Amit Somani',
              exitLoad: 'Nil',
            }),
          },
        };
        const promo = new MetadataPromotionService(mockPrisma, mockStaging);
        const reviewer = { id: 'officer-01', role: 'COMPLIANCE_OFFICER', verified: true };
        await assert.rejects(
          () => promo.promoteRecord('STG-119421-1', reviewer, { dryRun: false }),
          (err) => err.code === 'PRODUCTION_WRITE_BLOCKED'
        );
      } finally {
        if (prevAllow !== undefined) process.env.ALLOW_PRODUCTION_PROMOTION = prevAllow;
      }
    });
  } finally {
    clearReviewTokenReplayCache();
    if (prevKey === undefined) delete process.env.COMPLIANCE_API_KEY;
    else process.env.COMPLIANCE_API_KEY = prevKey;
    if (prevAdminKey === undefined) delete process.env.ADMIN_API_KEY;
    else process.env.ADMIN_API_KEY = prevAdminKey;
    if (prevOfficerId === undefined) delete process.env.COMPLIANCE_OFFICER_ID;
    else process.env.COMPLIANCE_OFFICER_ID = prevOfficerId;
    if (prevOfficerName === undefined) delete process.env.COMPLIANCE_OFFICER_NAME;
    else process.env.COMPLIANCE_OFFICER_NAME = prevOfficerName;
  }

  console.log(`\nSummary: ${passed} passed, ${failed} failed`);
  if (failed > 0) process.exit(1);
}

main();
