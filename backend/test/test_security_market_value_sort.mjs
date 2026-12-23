import assert from 'node:assert/strict';
import prisma from '../src/prisma.js';
import { getSecurities } from '../src/services/securityService.js';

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
  // Deterministic dataset across 2 pages proving SQL-level market_value ordering BEFORE skip/take
  const dataset = [
    { id: 1, isin: 'INE000A00001', name: 'Alpha', assetType: 'EQUITY', totalMv: 100 },
    { id: 2, isin: 'INE000A00002', name: 'Beta', assetType: 'EQUITY', totalMv: 500 },
    { id: 3, isin: 'INE000A00003', name: 'Gamma', assetType: 'EQUITY', totalMv: 300 },
    { id: 4, isin: 'INE000A00004', name: 'Delta', assetType: 'EQUITY', totalMv: 900 },
    { id: 5, isin: 'INE000A00005', name: 'Epsilon', assetType: 'EQUITY', totalMv: 200 },
    { id: 6, isin: 'INE000A00006', name: 'Zeta', assetType: 'EQUITY', totalMv: 700 },
  ];

  const origQueryRawUnsafe = prisma.$queryRawUnsafe;
  const origFindMany = prisma.security.findMany;
  const executedSql = [];

  prisma.$queryRawUnsafe = async (sql, ...params) => {
    executedSql.push({ sql, params });
    if (sql.includes('COUNT(*)')) {
      return [{ cnt: dataset.length }];
    }
    const isAsc = sql.includes('ASC, s.id ASC');
    const limit = params[params.length - 2];
    const offset = params[params.length - 1];
    const sorted = [...dataset].sort((a, b) => (isAsc ? a.totalMv - b.totalMv : b.totalMv - a.totalMv));
    return sorted.slice(offset, offset + limit).map((r) => ({ id: r.id }));
  };

  prisma.security.findMany = async ({ where }) => {
    const ids = where.id.in;
    // Deliberately return out of order to verify service preserves exact SQL ordering
    return dataset
      .filter((d) => ids.includes(d.id))
      .reverse()
      .map((d) => ({
        id: d.id,
        isin: d.isin,
        name: d.name,
        ticker: null,
        assetType: d.assetType,
        sector: null,
        marketCapCategory: null,
        creditRating: null,
        issuer: null,
        couponRate: null,
        maturityDate: null,
        _count: { fundHoldings: 1 },
        fundHoldings: [{ marketValueInInr: d.totalMv }],
      }));
  };

  try {
    await test('1. market_value DESC orders globally across page 1 and page 2 using SQL LIMIT/OFFSET', async () => {
      const p1 = await getSecurities({ sortBy: 'market_value', sortOrder: 'desc', page: 1, limit: 3 });
      const p2 = await getSecurities({ sortBy: 'market_value', sortOrder: 'desc', page: 2, limit: 3 });

      assert.deepEqual(
        p1.securities.map((s) => s.totalMarketValueInInr),
        [900, 700, 500]
      );
      assert.deepEqual(
        p2.securities.map((s) => s.totalMarketValueInInr),
        [300, 200, 100]
      );
      assert.equal(p1.pagination.total, 6);
      assert.equal(p1.pagination.hasNext, true);
      assert.equal(p2.pagination.hasNext, false);
      assert.ok(executedSql.some((q) => q.sql.includes('ORDER BY COALESCE(SUM(fh.market_value_in_inr), 0) DESC')));
    });

    await test('2. market_value ASC orders globally across page 1 and page 2', async () => {
      const p1 = await getSecurities({ sortBy: 'market_value', sortOrder: 'asc', page: 1, limit: 3 });
      const p2 = await getSecurities({ sortBy: 'market_value', sortOrder: 'asc', page: 2, limit: 3 });

      assert.deepEqual(
        p1.securities.map((s) => s.totalMarketValueInInr),
        [100, 200, 300]
      );
      assert.deepEqual(
        p2.securities.map((s) => s.totalMarketValueInInr),
        [500, 700, 900]
      );
    });
  } finally {
    prisma.$queryRawUnsafe = origQueryRawUnsafe;
    prisma.security.findMany = origFindMany;
  }

  console.log(`\nSummary: ${passed} passed, ${failed} failed`);
  if (failed > 0) process.exit(1);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
