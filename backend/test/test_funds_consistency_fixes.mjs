import assert from 'assert';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../.env') });
const isoUrl = process.env.ISOLATED_DATABASE_URL;
if (!isoUrl || !isoUrl.includes('mf_tracker_task4_isolated')) {
  throw new Error('Refusing non-isolated DB');
}
process.env.APP_DATABASE_URL = isoUrl;

const { listFunds } = await import('../src/services/fundService.js');
const { default: buildApp } = await import('../src/app.js');
const { default: prisma } = await import('../src/prisma.js');

const results = [];
async function test(name, fn) {
  try {
    const detail = await fn();
    results.push({ name, status: 'PASS', detail });
    console.log(`[PASS] ${name}${detail ? ' — ' + detail : ''}`);
  } catch (err) {
    results.push({ name, status: 'FAIL', error: err.message });
    console.log(`[FAIL] ${name} — ${err.message}`);
    process.exitCode = 1;
  }
}

try {
  const [db] = await prisma.$queryRaw`SELECT current_database() AS db`;
  assert.strictEqual(db.db, 'mf_tracker_task4_isolated');

  // 1. API response shape & pagination
  const app = await buildApp({ logger: false });
  await test('GET /api/funds returns standardized { success, data, pagination } with avgExpenseRatio', async () => {
    const res = await app.inject({ method: 'GET', url: '/api/funds?page=1&limit=10' });
    assert.strictEqual(res.statusCode, 200);
    const body = res.json();
    assert.strictEqual(body.success, true);
    assert.ok(Array.isArray(body.data));
    assert.strictEqual(body.data.length, 10);
    assert.ok('total' in body.pagination);
    assert.ok('totalFamilyAumCrores' in body.pagination);
    assert.ok('totalVerifiedFamilies' in body.pagination);
    assert.ok('avgExpenseRatio' in body.pagination);
    return `total=${body.pagination.total}, avgTER=${body.pagination.avgExpenseRatio}`;
  });
  await app.close();

  // 2. Average TER is identical across page 1 and page 2
  await test('Average TER is computed over full filtered set (identical on page 1 and page 2)', async () => {
    const p1 = await listFunds({ category: 'equity', page: 1, limit: 25 });
    const p2 = await listFunds({ category: 'equity', page: 2, limit: 25 });
    assert.strictEqual(p1.pagination.total, p2.pagination.total);
    assert.strictEqual(p1.pagination.avgExpenseRatio, p2.pagination.avgExpenseRatio);
    assert.ok(p1.pagination.avgExpenseRatio !== null);
    return `total=${p1.pagination.total}, p1AvgTER=${p1.pagination.avgExpenseRatio}, p2AvgTER=${p2.pagination.avgExpenseRatio}`;
  });

  // 3. Effective AUM filter matches across sort_by=aum and sort_by=family_aum
  await test('min_aum/max_aum filter returns identical total & avgTER for sort_by=aum and sort_by=family_aum', async () => {
    const byAum = await listFunds({ min_aum: 1000, max_aum: 50000, sort_by: 'aum', sort_order: 'desc', page: 1, limit: 25 });
    const byFam = await listFunds({ min_aum: 1000, max_aum: 50000, sort_by: 'family_aum', sort_order: 'desc', page: 1, limit: 25 });
    assert.strictEqual(byAum.pagination.total, byFam.pagination.total);
    assert.strictEqual(byAum.pagination.avgExpenseRatio, byFam.pagination.avgExpenseRatio);
    assert.strictEqual(byAum.pagination.totalVerifiedFamilies, byFam.pagination.totalVerifiedFamilies);
    for (const f of byFam.funds) {
      const eff = f.familyAumCrores ?? f.aumCrores;
      assert.ok(eff >= 1000 && eff <= 50000, `effective AUM ${eff} out of range for ${f.schemeCode}`);
    }
    return `total=${byAum.pagination.total}, families=${byAum.pagination.totalVerifiedFamilies}`;
  });

  // 4. Family AUM sorting pagination determinism (no duplicate IDs across page 1 & page 2)
  await test('family_aum sorting is deterministic with zero overlap between page 1 and page 2', async () => {
    const p1 = await listFunds({ sort_by: 'family_aum', sort_order: 'desc', page: 1, limit: 25 });
    const p2 = await listFunds({ sort_by: 'family_aum', sort_order: 'desc', page: 2, limit: 25 });
    const ids1 = new Set(p1.funds.map((f) => f.id));
    const overlap = p2.funds.filter((f) => ids1.has(f.id));
    assert.strictEqual(overlap.length, 0, `unexpected overlap: ${overlap.length}`);
    assert.strictEqual(p1.pagination.total, p2.pagination.total);
    return `p1=${p1.funds.length}, p2=${p2.funds.length}, overlap=0`;
  });

  // 5. Non-JSON 200 OK response guard in fetchJson logic (unit check)
  await test('Non-JSON 200 OK response guard throws INVALID_JSON_RESPONSE', async () => {
    const origFetch = global.fetch;
    global.fetch = async () => ({
      ok: true,
      status: 200,
      text: async () => '<!DOCTYPE html><html><body>SPA</body></html>',
    });
    try {
      const { default: api } = await import('../../frontend/src/api/client.js');
      await assert.rejects(
        () => api.getFunds(),
        (err) => err.code === 'INVALID_JSON_RESPONSE' && /non-JSON/i.test(err.message)
      );
    } finally {
      global.fetch = origFetch;
    }
    return 'threw INVALID_JSON_RESPONSE on HTML 200';
  });

  console.log(`\nFUNDS_CONSISTENCY_TESTS: ${results.filter((r) => r.status === 'PASS').length}/${results.length} PASS`);
} finally {
  await prisma.$disconnect();
}
