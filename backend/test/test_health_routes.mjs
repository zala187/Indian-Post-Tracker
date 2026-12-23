import assert from 'node:assert/strict';
import Fastify from 'fastify';
import prisma from '../src/prisma.js';
import healthRoutes from '../src/routes/health.js';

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
  const loggedErrors = [];
  const app = Fastify({
    logger: {
      level: 'silent',
    },
  });
  app.addHook('onRequest', async (req) => {
    const origError = req.log.error.bind(req.log);
    req.log.error = (err, msg) => {
      loggedErrors.push({ message: err?.message, msg });
      return origError(err, msg);
    };
  });
  await app.register(healthRoutes, { prefix: '/api' });
  await app.ready();

  // Save original Prisma methods
  const origQueryRaw = prisma.$queryRaw;
  const origMfAggregate = prisma.mutualFund.aggregate;
  const origFhAggregate = prisma.fundHolding.aggregate;
  const origSyncFindFirst = prisma.batchSyncLog.findFirst;
  const origMfCount = prisma.mutualFund.count;

  try {
    // 1. Healthy DB scenario for GET /api/health
    await test('1. GET /api/health returns 200 healthy when DB responds', async () => {
      prisma.$queryRaw = async () => [{ db_name: 'mf_tracker_test_mock' }];
      const res = await app.inject({ method: 'GET', url: '/api/health' });
      assert.equal(res.statusCode, 200);
      const body = res.json();
      assert.equal(body.status, 'healthy');
      assert.equal(body.database.status, 'connected');
      assert.equal(body.database.target, 'mf_tracker_test_mock');
    });

    // 2. Unavailable DB scenario sanitizes public error while logging detail server-side
    await test('2. GET /api/health returns sanitized 503 and logs raw error server-side', async () => {
      loggedErrors.length = 0;
      const secretMsg = 'password authentication failed for user "postgres" at 127.0.0.1:5435';
      prisma.$queryRaw = async () => { throw new Error(secretMsg); };

      const res = await app.inject({ method: 'GET', url: '/api/health' });
      assert.equal(res.statusCode, 503);
      const body = res.json();
      assert.equal(body.status, 'unhealthy');
      assert.equal(body.database.status, 'disconnected');
      assert.equal(body.database.error, 'Database connectivity check failed');
      assert.ok(!JSON.stringify(body).includes('postgres'), 'Public response must not leak DB user/details');
      assert.ok(loggedErrors.some((e) => e.message === secretMsg), 'Server-side log must retain detailed error');
    });

    // 3. Dynamic freshness metadata derives dates from DB (no hardcoded obsolete dates)
    await test('3. GET /api/freshness derives dates dynamically with no hardcoded obsolete dates', async () => {
      prisma.mutualFund.aggregate = async () => ({ _max: { navDate: new Date('2026-12-18T00:00:00Z') } });
      prisma.fundHolding.aggregate = async () => ({ _max: { portfolioMonth: new Date('2026-11-30T00:00:00Z') } });
      prisma.batchSyncLog.findFirst = async () => ({ startedAt: new Date('2026-12-19T10:30:00Z') });
      prisma.mutualFund.count = async (args) => (args?.where?.portfolioStatus ? 5977 : 14430);

      const res = await app.inject({ method: 'GET', url: '/api/freshness' });
      assert.equal(res.statusCode, 200);
      const data = res.json().data;
      assert.equal(data.latestNavDate, '2026-12-18');
      assert.equal(data.latestPortfolioMonth, '2026-11-30');
      assert.ok(data.portfolioVerificationNotice.includes('Nov 2026'));
      assert.ok(!data.currentDate.includes('2026-11-07'), 'Must not return hardcoded 2026-11-07');
      assert.ok(!data.portfolioVerificationNotice.includes('30 September 2026'), 'Must not return hardcoded 30 September 2026');
    });
  } finally {
    prisma.$queryRaw = origQueryRaw;
    prisma.mutualFund.aggregate = origMfAggregate;
    prisma.fundHolding.aggregate = origFhAggregate;
    prisma.batchSyncLog.findFirst = origSyncFindFirst;
    prisma.mutualFund.count = origMfCount;
    await app.close();
  }

  console.log(`\nSummary: ${passed} passed, ${failed} failed`);
  if (failed > 0) process.exit(1);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
