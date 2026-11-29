// Task 23B Verification Test Suite: Correct Remaining AUM Semantics
// Verifies:
// 1. Missing family AUM remains null (never falls back to portfolio market value)
// 2. Portfolio market value is never used as AUM
// 3. Shared family corpus is NEVER exposed as individual plan AUM (planAumCrores is null)
// 4. Verified family variants (amcId + schemeName) are counted exactly once
// 5. Unverified relationships are never grouped
// 6. Existing global filters, pagination, and database records remain 100% intact

import assert from 'assert';
import buildApp from '../src/app.js';
import prisma from '../src/prisma.js';

export async function runTask23bTests() {
  console.log('======================================================================');
  console.log('   TASK 23B: FOCUSED AUM SEMANTICS & GROUPING VERIFICATION SUITE      ');
  console.log('======================================================================\n');

  const app = await buildApp();
  await app.ready();

  let passed = 0;
  let failed = 0;

  function test(desc, fn) {
    try {
      fn();
      console.log(`  ✓ PASS: ${desc}`);
      passed++;
    } catch (err) {
      console.error(`  ✗ FAIL: ${desc}`);
      console.error(`    ${err.message}`);
      failed++;
    }
  }

  try {
    // -------------------------------------------------------------------------
    // 1. Shared corpus is NEVER exposed as individual plan AUM (planAumCrores)
    // -------------------------------------------------------------------------
    console.log('[1/5] Testing Requirement 2: Shared Corpus is NEVER exposed as planAumCrores...');

    // Primary Plan: Baroda Direct Growth (148474)
    const barodaPrimRes = await app.inject({ method: 'GET', url: '/api/funds/148474' });
    const barodaPrim = JSON.parse(barodaPrimRes.body).data.fund;
    test('Baroda Direct Growth (148474): familyAumCrores is official corpus ₹1,762.3672 Cr', () => {
      assert(Math.abs(barodaPrim.familyAumCrores - 1762.3672) < 0.01);
    });
    test('Baroda Direct Growth (148474): planAumCrores is strictly NULL (not exposed as shared corpus)', () => {
      assert.strictEqual(barodaPrim.planAumCrores, null);
    });
    test('Baroda Direct Growth (148474): isOptionAumDisclosed is false', () => {
      assert.strictEqual(barodaPrim.isOptionAumDisclosed, false);
    });

    // Companion Plan: Baroda Regular Growth (148471)
    const barodaCompRes = await app.inject({ method: 'GET', url: '/api/funds/148471' });
    const barodaComp = JSON.parse(barodaCompRes.body).data.fund;
    test('Baroda Regular Growth (148471): familyAumCrores is official corpus ₹1,762.3672 Cr', () => {
      assert(Math.abs(barodaComp.familyAumCrores - 1762.3672) < 0.01);
    });
    test('Baroda Regular Growth (148471): planAumCrores is strictly NULL', () => {
      assert.strictEqual(barodaComp.planAumCrores, null);
    });
    test('Baroda Regular Growth (148471): isOptionAumDisclosed is false', () => {
      assert.strictEqual(barodaComp.isOptionAumDisclosed, false);
    });

    // Primary Plan: Parag Parikh Flexi Cap Direct Growth (122639)
    const ppfasPrimRes = await app.inject({ method: 'GET', url: '/api/funds/122639' });
    const ppfasPrim = JSON.parse(ppfasPrimRes.body).data.fund;
    test('PPFAS Flexi Cap (122639): familyAumCrores is ₹1,45,070.50 Cr', () => {
      assert(Math.abs(ppfasPrim.familyAumCrores - 145070.4975) < 0.01);
    });
    test('PPFAS Flexi Cap (122639): planAumCrores is strictly NULL (shared corpus not exposed as plan AUM)', () => {
      assert.strictEqual(ppfasPrim.planAumCrores, null);
    });

    // Primary Plan: SBI Retirement Conservative (148688)
    const sbiPrimRes = await app.inject({ method: 'GET', url: '/api/funds/148688' });
    const sbiPrim = JSON.parse(sbiPrimRes.body).data.fund;
    test('SBI Retirement Conservative (148688): familyAumCrores is ₹180.0409 Cr', () => {
      assert(Math.abs(sbiPrim.familyAumCrores - 180.0409) < 0.01);
    });
    test('SBI Retirement Conservative (148688): planAumCrores is strictly NULL', () => {
      assert.strictEqual(sbiPrim.planAumCrores, null);
    });

    // -------------------------------------------------------------------------
    // 2. Missing family AUM remains null & Portfolio Market Value is never used as AUM
    // -------------------------------------------------------------------------
    console.log('\n[2/5] Testing Requirement 1: Missing Family AUM remains NULL & Market Value Never Used as AUM...');

    // Look up an unverified scheme with no family AUM
    const unverifiedScheme = await prisma.mutualFund.findFirst({
      where: { portfolioStatus: 'PORTFOLIO_UNAVAILABLE' }
    });
    const unverifiedRes = await app.inject({ method: 'GET', url: `/api/funds/${unverifiedScheme.schemeCode}` });
    const unverifiedFund = JSON.parse(unverifiedRes.body).data.fund;

    test('Unverified Scheme: familyAumCrores is strictly NULL', () => {
      assert.strictEqual(unverifiedFund.familyAumCrores, null);
    });
    test('Unverified Scheme: planAumCrores is strictly NULL', () => {
      assert.strictEqual(unverifiedFund.planAumCrores, null);
    });
    test('Unverified Scheme: portfolioMarketValueCrores is strictly NULL', () => {
      assert.strictEqual(unverifiedFund.portfolioMarketValueCrores, null);
    });

    // Verified Scheme: verify portfolioMarketValueCrores is independent from familyAumCrores
    test('Baroda 148474: portfolioMarketValueCrores exists as holdings sum (1,762.3672 Cr)', () => {
      assert(barodaPrim.portfolioMarketValueCrores !== null);
      assert(Math.abs(barodaPrim.portfolioMarketValueCrores - 1762.3672) < 0.01);
    });

    // -------------------------------------------------------------------------
    // 3. Verified family variants (amcId + schemeName) are counted exactly once
    // -------------------------------------------------------------------------
    console.log('\n[3/5] Testing Requirement 3: Verified Family Variants are Counted Once...');

    // Baroda search returns all 4 plan variants
    const barodaListRes = await app.inject({
      method: 'GET',
      url: '/api/funds?search=Baroda+BNP+Paribas+Large+and+Mid+Cap'
    });
    const barodaListBody = JSON.parse(barodaListRes.body);
    test('Baroda search returns >= 4 plan records', () => {
      assert(barodaListBody.data.length >= 4);
    });
    test('Baroda search deduplicates to exactly 1 verified family in pagination', () => {
      assert.strictEqual(barodaListBody.pagination.totalVerifiedFamilies, 1);
    });
    test('Baroda search totalFamilyAumCrores counts family corpus exactly once (₹1,762.3672 Cr, NOT 4x)', () => {
      assert(Math.abs(barodaListBody.pagination.totalFamilyAumCrores - 1762.3672) < 0.01);
    });

    // All verified funds query
    const allVerifiedRes = await app.inject({
      method: 'GET',
      url: '/api/funds?portfolio_status=PORTFOLIO_VERIFIED&limit=25'
    });
    const allVerifiedBody = JSON.parse(allVerifiedRes.body);
    test('All verified funds deduplicate to exactly 421 families', () => {
      assert.strictEqual(allVerifiedBody.pagination.totalVerifiedFamilies, 421);
    });
    test('All verified funds global deduplicated family AUM is ₹23,70,304.44 Cr', () => {
      assert(Math.abs(allVerifiedBody.pagination.totalFamilyAumCrores - 2370304.4434) < 1.0);
    });

    // -------------------------------------------------------------------------
    // 4. Unverified relationships are not grouped
    // -------------------------------------------------------------------------
    console.log('\n[4/5] Testing Requirement 3: Unverified Relationships are Never Grouped...');

    const unverifiedListRes = await app.inject({
      method: 'GET',
      url: '/api/funds?portfolio_status=PORTFOLIO_UNAVAILABLE&limit=10'
    });
    const unverifiedListBody = JSON.parse(unverifiedListRes.body);

    test('Unverified query returns 0 verified families in pagination', () => {
      assert.strictEqual(unverifiedListBody.pagination.totalVerifiedFamilies, 0);
    });
    test('Unverified query returns 0 totalFamilyAumCrores', () => {
      assert.strictEqual(unverifiedListBody.pagination.totalFamilyAumCrores, 0);
    });
    test('Every returned unverified fund has familyAumCrores = NULL', () => {
      const allNull = unverifiedListBody.data.every((f) => f.familyAumCrores === null);
      assert(allNull);
    });
    test('Every returned unverified fund has planAumCrores = NULL', () => {
      const allNull = unverifiedListBody.data.every((f) => f.planAumCrores === null);
      assert(allNull);
    });

    // -------------------------------------------------------------------------
    // 5. Preservation of Database Baseline and Corrected Mappings
    // -------------------------------------------------------------------------
    console.log('\n[5/5] Testing Requirement 4: Preservation of Database Baseline & Mappings...');

    const [totalSchemes, verifiedSchemes, totalHoldings, totalSecurities] = await Promise.all([
      prisma.mutualFund.count(),
      prisma.mutualFund.count({ where: { portfolioStatus: 'PORTFOLIO_VERIFIED' } }),
      prisma.fundHolding.count(),
      prisma.security.count(),
    ]);

    test('Total AMFI scheme records preserved: 14,430', () => {
      assert.strictEqual(totalSchemes, 14430);
    });
    test('Total verified schemes preserved: 1,350', () => {
      assert.strictEqual(verifiedSchemes, 1350);
    });
    test('Total holdings records preserved: 110,748', () => {
      assert.strictEqual(totalHoldings, 110748);
    });
    test('Total distinct securities preserved: 3,905', () => {
      assert.strictEqual(totalSecurities, 3905);
    });

    // 5 Corrected Scheme Mappings Holdings Check
    const targetChecks = [
      { name: 'Baroda BNP Paribas Large and Mid Cap fund', holds: 56, plans: 4 },
      { name: 'Groww Nifty EV & New Age Automotive ETF FOF', holds: 2, plans: 4 },
      { name: 'Nippon India Fixed Maturity Plan - XLIV - Series 1', holds: 19, plans: 4 },
      { name: 'Nippon India Fixed Maturity Plan - XLV - Series 5', holds: 17, plans: 3 },
      { name: 'SBI Retirement Benefit Fund - Conservative Plan', holds: 59, plans: 4 },
    ];

    for (const tc of targetChecks) {
      const funds = await prisma.mutualFund.findMany({
        where: {
          schemeName: tc.name,
          portfolioStatus: { in: ['PORTFOLIO_VERIFIED', 'HISTORICAL_DISCLOSURE_ONLY'] },
        },
        include: { holdings: true },
      });
      test(`${tc.name}: Exactly ${tc.plans} plans, each with ${tc.holds} holdings`, () => {
        assert.strictEqual(funds.length, tc.plans);
        assert(funds.every((f) => f.holdings.length === tc.holds));
      });
    }

    console.log('\n======================================================================');
    console.log(`TASK 23B SUMMARY: Total: ${passed + failed} | Passed: ${passed} | Failed: ${failed}`);
    console.log('======================================================================');

    if (failed > 0) process.exit(1);
  } finally {
    await app.close();
    await prisma.$disconnect();
  }
}

// Direct execution
if (process.argv[1] && process.argv[1].endsWith('test-task23b.js')) {
  runTask23bTests().catch((err) => {
    console.error('Fatal execution error:', err);
    process.exit(1);
  });
}
