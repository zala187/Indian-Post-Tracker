// Task 23A Verification Test Suite
// Verifies:
// 1. Companion Plan Semantics (individual plan AUM is null / not independently disclosed)
// 2. Family AUM and Portfolio Market Value distinction
// 3. Screen 1 Global Family AUM Aggregation across filtered results
// 4. Pagination Independence and Multi-Page Anti-Double-Counting
// 5. Filter-specific Global Deduplication
import assert from 'assert';
import buildApp from '../src/app.js';
import prisma from '../src/prisma.js';

export async function runTask23aVerification() {
  console.log('======================================================================');
  console.log('   TASK 23A: AUM SEMANTICS & GLOBAL PAGINATION VERIFICATION SUITE    ');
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
    // 1. Companion Plan Semantics (Fix 1)
    // -------------------------------------------------------------------------
    console.log('[1/5] Testing Fix 1: Companion Plan AUM Semantics & Field Separation...');
    
    // Baroda Regular Growth (Companion: 148471)
    const barodaCompRes = await app.inject({ method: 'GET', url: '/api/funds/148471' });
    test('Baroda Companion 148471 returns HTTP 200', () => {
      assert.strictEqual(barodaCompRes.statusCode, 200);
    });
    const barodaCompFund = JSON.parse(barodaCompRes.body).data.fund;
    test('Baroda Companion planAumCrores is NULL (Not Disclosed)', () => {
      assert.strictEqual(barodaCompFund.planAumCrores, null);
    });
    test('Baroda Companion aumCrores is NULL', () => {
      assert.strictEqual(barodaCompFund.aumCrores, null);
    });
    test('Baroda Companion isOptionAumDisclosed is false', () => {
      assert.strictEqual(barodaCompFund.isOptionAumDisclosed, false);
    });
    test('Baroda Companion isFamilyAum is true', () => {
      assert.strictEqual(barodaCompFund.isFamilyAum, true);
    });
    test('Baroda Companion familyAumCrores is ₹1,762.3672 Cr', () => {
      assert(Math.abs(barodaCompFund.familyAumCrores - 1762.3672) < 0.01);
    });
    test('Baroda Companion portfolioMarketValueCrores is ₹1,762.3672 Cr', () => {
      assert(Math.abs(barodaCompFund.portfolioMarketValueCrores - 1762.3672) < 0.01);
    });
    test('Baroda Companion has all 56 holdings', () => {
      assert.strictEqual(barodaCompFund.totalHoldingsCount, 56);
    });

    // Baroda Direct Growth (Primary: 148474)
    const barodaPrimRes = await app.inject({ method: 'GET', url: '/api/funds/148474' });
    const barodaPrimFund = JSON.parse(barodaPrimRes.body).data.fund;
    test('Baroda Primary 148474 familyAumCrores is ₹1,762.3672 Cr', () => {
      assert(Math.abs(barodaPrimFund.familyAumCrores - 1762.3672) < 0.01);
    });
    test('Baroda Primary 148474 portfolioMarketValueCrores is ₹1,762.3672 Cr', () => {
      assert(Math.abs(barodaPrimFund.portfolioMarketValueCrores - 1762.3672) < 0.01);
    });

    // SBI Retirement Conservative Companion (148687)
    const sbiCompRes = await app.inject({ method: 'GET', url: '/api/funds/148687' });
    const sbiCompFund = JSON.parse(sbiCompRes.body).data.fund;
    test('SBI Companion 148687 planAumCrores is NULL', () => {
      assert.strictEqual(sbiCompFund.planAumCrores, null);
    });
    test('SBI Companion familyAumCrores is ₹180.0409 Cr', () => {
      assert(Math.abs(sbiCompFund.familyAumCrores - 180.0409) < 0.01);
    });
    test('SBI Companion portfolioMarketValueCrores is ₹180.0409 Cr', () => {
      assert(Math.abs(sbiCompFund.portfolioMarketValueCrores - 180.0409) < 0.01);
    });

    // Nippon XLIV-1 Companion (150628)
    const nipCompRes = await app.inject({ method: 'GET', url: '/api/funds/150628' });
    const nipCompFund = JSON.parse(nipCompRes.body).data.fund;
    test('Nippon XLIV-1 Companion 150628 planAumCrores is NULL', () => {
      assert.strictEqual(nipCompFund.planAumCrores, null);
    });
    test('Nippon XLIV-1 Companion familyAumCrores is ₹81.164 Cr', () => {
      assert(Math.abs(nipCompFund.familyAumCrores - 81.164) < 0.01);
    });

    // Nippon XLV-5 Companion (151710)
    const nip5CompRes = await app.inject({ method: 'GET', url: '/api/funds/151710' });
    const nip5CompFund = JSON.parse(nip5CompRes.body).data.fund;
    test('Nippon XLV-5 Companion 151710 planAumCrores is NULL', () => {
      assert.strictEqual(nip5CompFund.planAumCrores, null);
    });
    test('Nippon XLV-5 Companion familyAumCrores is ₹60.3067 Cr', () => {
      assert(Math.abs(nip5CompFund.familyAumCrores - 60.3067) < 0.01);
    });

    // Groww EV FoF Companion (152770)
    const growwCompRes = await app.inject({ method: 'GET', url: '/api/funds/152770' });
    const growwCompFund = JSON.parse(growwCompRes.body).data.fund;
    test('Groww EV FoF Companion 152770 planAumCrores is NULL', () => {
      assert.strictEqual(growwCompFund.planAumCrores, null);
    });
    test('Groww EV FoF Companion familyAumCrores is ₹170.0278 Cr', () => {
      assert(Math.abs(growwCompFund.familyAumCrores - 170.0278) < 0.01);
    });

    // -------------------------------------------------------------------------
    // 2. Global Family AUM Aggregation Across Complete Filtered Set (Fix 2)
    // -------------------------------------------------------------------------
    console.log('\n[2/5] Testing Fix 2: Screen 1 Global Family AUM Aggregation...');
    const page1Res = await app.inject({
      method: 'GET',
      url: '/api/funds?portfolio_status=PORTFOLIO_VERIFIED&limit=2&page=1',
    });
    const page1Body = JSON.parse(page1Res.body);
    test('Page 1 response includes pagination.totalFamilyAumCrores', () => {
      assert(page1Body.pagination.totalFamilyAumCrores !== undefined);
    });
    test('Global verified families count is exactly 421', () => {
      assert.strictEqual(page1Body.pagination.totalVerifiedFamilies, 421);
    });
    test('Global deduplicated family AUM is ₹23,70,304.44 Cr', () => {
      assert(Math.abs(page1Body.pagination.totalFamilyAumCrores - 2370304.4434) < 1.0);
    });

    // -------------------------------------------------------------------------
    // 3. Multi-Page Pagination Stability (Anti-Double-Counting)
    // -------------------------------------------------------------------------
    console.log('\n[3/5] Testing Pagination Independence Across Pages 1, 2, and 3...');
    const page2Res = await app.inject({
      method: 'GET',
      url: '/api/funds?portfolio_status=PORTFOLIO_VERIFIED&limit=2&page=2',
    });
    const page2Body = JSON.parse(page2Res.body);
    test('Page 2 returns page=2', () => {
      assert.strictEqual(page2Body.pagination.page, 2);
    });
    test('Page 2 totalFamilyAumCrores matches Page 1 (No page-level double-counting)', () => {
      assert.strictEqual(page2Body.pagination.totalFamilyAumCrores, page1Body.pagination.totalFamilyAumCrores);
    });
    test('Page 2 totalVerifiedFamilies matches Page 1', () => {
      assert.strictEqual(page2Body.pagination.totalVerifiedFamilies, page1Body.pagination.totalVerifiedFamilies);
    });

    // -------------------------------------------------------------------------
    // 4. Filter-Specific Global Deduplication
    // -------------------------------------------------------------------------
    console.log('\n[4/5] Testing Filtered Global Deduplication...');
    // AMC filter: PPFAS
    const ppfasRes = await app.inject({ method: 'GET', url: '/api/funds?amc=ppfas-mf&limit=2&page=1' });
    const ppfasBody = JSON.parse(ppfasRes.body);
    test('PPFAS filtered verified families is 4', () => {
      assert.strictEqual(ppfasBody.pagination.totalVerifiedFamilies, 4);
    });
    test('PPFAS global family AUM is ₹1,59,153.10 Cr', () => {
      assert(Math.abs(ppfasBody.pagination.totalFamilyAumCrores - 159153.104) < 1.0);
    });

    // Search filter: Baroda
    const barodaSearchRes = await app.inject({
      method: 'GET',
      url: '/api/funds?search=Baroda+BNP+Paribas+Large+and+Mid+Cap',
    });
    const barodaSearchBody = JSON.parse(barodaSearchRes.body);
    test('Baroda search matches exactly 1 family', () => {
      assert.strictEqual(barodaSearchBody.pagination.totalVerifiedFamilies, 1);
    });
    test('Baroda search deduplicates family AUM to ₹1,762.3672 Cr across all variants', () => {
      assert(Math.abs(barodaSearchBody.pagination.totalFamilyAumCrores - 1762.3672) < 0.01);
    });
    test('Baroda search returned 4 plan variants', () => {
      assert(barodaSearchBody.data.length >= 4);
    });

    // -------------------------------------------------------------------------
    // 5. Database Preserved Record Counts
    // -------------------------------------------------------------------------
    console.log('\n[5/5] Testing Database Integrity & Preserved Counts...');
    const [totalSchemes, verifiedSchemes, totalHoldings, totalSecurities] = await Promise.all([
      prisma.mutualFund.count(),
      prisma.mutualFund.count({ where: { portfolioStatus: 'PORTFOLIO_VERIFIED' } }),
      prisma.fundHolding.count(),
      prisma.security.count(),
    ]);

    test('Total AMFI schemes preserved at 14,430', () => {
      assert.strictEqual(totalSchemes, 14430);
    });
    test('Total verified schemes preserved at 1,350', () => {
      assert.strictEqual(verifiedSchemes, 1350);
    });
    test('Total holdings preserved at 110,748', () => {
      assert.strictEqual(totalHoldings, 110748);
    });
    test('Total securities preserved at 3,905', () => {
      assert.strictEqual(totalSecurities, 3905);
    });

    console.log('\n======================================================================');
    console.log(`TASK 23A SUMMARY: Total: ${passed + failed} | Passed: ${passed} | Failed: ${failed}`);
    console.log('======================================================================');

    if (failed > 0) process.exit(1);
  } finally {
    await app.close();
    await prisma.$disconnect();
  }
}

// Direct execution
if (process.argv[1] && process.argv[1].endsWith('test-task23a.js')) {
  runTask23aVerification().catch((err) => {
    console.error('Fatal execution error:', err);
    process.exit(1);
  });
}
