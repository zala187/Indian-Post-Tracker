import assert from 'assert';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import prisma from '../src/prisma.js';
import { getSecurityByIsin } from '../src/services/securityService.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function runRegressionTests() {
  console.log('========================================================================');
  console.log('   REGRESSION TEST SUITE: SECURITY SERVICE REPORTING DATES & FALLBACKS  ');
  console.log('========================================================================\n');

  let passed = 0;
  let total = 0;

  function test(name, fn) {
    total++;
    try {
      fn();
      console.log(`  [PASS] ${name}`);
      passed++;
    } catch (err) {
      console.error(`  [FAIL] ${name}`);
      console.error(`    ${err.message}`);
      throw err;
    }
  }

  async function testAsync(name, fn) {
    total++;
    try {
      await fn();
      console.log(`  [PASS] ${name}`);
      passed++;
    } catch (err) {
      console.error(`  [FAIL] ${name}`);
      console.error(`    ${err.message}`);
      throw err;
    }
  }

  // Test 1: Code Audit - Verify no hardcoded date literal fallback or cutoff in securityService.js
  test('1. Static Code Audit: No hardcoded date strings or cutoffs in securityService.js', () => {
    const srcPath = path.resolve(__dirname, '../src/services/securityService.js');
    const content = fs.readFileSync(srcPath, 'utf8');

    // Ensure no fallback like || '2026-10-31' or || '2026-09-30' exists for portfolioMonth
    const hasHardcodedPortfolioMonth = /portfolioMonth:\s*[^,\n]+\|\|\s*['"]2026-\d\d-\d\d['"]/i.test(content);
    assert.strictEqual(
      hasHardcodedPortfolioMonth,
      false,
      "securityService.js must NOT have any hardcoded fallback like || '2026-10-31' for portfolioMonth"
    );

    // Ensure no hardcoded calendar year cutoff like new Date('2026-01-01') exists
    const hasHardcodedYearCutoff = /['"]2026-01-01/i.test(content);
    assert.strictEqual(
      hasHardcodedYearCutoff,
      false,
      "securityService.js must NOT contain hardcoded year cutoff '2026-01-01'"
    );
  });

  // Test 2: Mixed reporting dates (HDFC Bank INE040A01034)
  await testAsync('2. Mixed Reporting Dates: Returns latest actual eligible date (2026-10-31)', async () => {
    const res = await getSecurityByIsin('INE040A01034');
    assert(res, 'HDFC Bank security returned');
    assert.strictEqual(res.summary.totalFundsHolding, 566, 'Total holdings count is 566');
    assert.strictEqual(res.summary.totalDistinctFundFamilies, 133, 'Total distinct families is 133');
    assert.strictEqual(res.summary.portfolioMonth, '2026-10-31', 'Latest reporting date returned is 2026-10-31');
    assert.strictEqual(res.summary.latestPortfolioMonth, '2026-10-31', 'latestPortfolioMonth alias matches 2026-10-31');
    assert.strictEqual(res.summary.isCurrentPeriodVerified, true, 'isCurrentPeriodVerified is true');
    assert.strictEqual(res.summary.reportingPeriodClassification, 'MULTI_PERIOD_DISCLOSURE', 'Classification is MULTI_PERIOD_DISCLOSURE');
    
    // Breakdown tests
    assert.strictEqual(res.summary.currentPeriod.totalFundsHolding, 402, 'Current period holdings is 402 (41 Oct + 361 Sep)');
    assert.strictEqual(res.summary.historicalBaseline.totalFundsHolding, 164, 'Historical baseline holdings is 164 (Sep 2024)');
    assert.strictEqual(res.summary.currentPeriod.totalMarketValueCrores, 58542.7576, 'Current period market value is ₹58,542.76 Cr');
    assert.strictEqual(res.summary.historicalBaseline.totalMarketValueCrores, 56048.9003, 'Historical baseline market value is ₹56,048.90 Cr');
    assert.strictEqual(res.summary.totalMarketValueCrores, 114591.6579, 'Combined all-period value is ₹1,14,591.66 Cr');
  });

  // Test 3: Empty holdings security (0 holdings)
  await testAsync('3. Empty Holdings: Reporting date must be null/unavailable', async () => {
    // Find or test a security with 0 holdings
    const zeroHoldingSec = await prisma.security.findFirst({
      where: {
        fundHoldings: { none: {} }
      }
    });

    if (zeroHoldingSec) {
      const res = await getSecurityByIsin(zeroHoldingSec.isin);
      assert(res, 'Security found');
      assert.strictEqual(res.summary.totalFundsHolding, 0, 'Holdings count is 0');
      assert.strictEqual(res.summary.portfolioMonth, null, 'portfolioMonth is null for empty holdings');
      assert.strictEqual(res.summary.latestPortfolioMonth, null, 'latestPortfolioMonth is null for empty holdings');
      assert.strictEqual(res.summary.isCurrentPeriodVerified, false, 'isCurrentPeriodVerified is false');
      assert.strictEqual(res.summary.reportingPeriodClassification, 'NO_HOLDINGS_RECORDED', 'Classification is NO_HOLDINGS_RECORDED');
    } else {
      console.log('    (Note: Every security in test DB currently has holdings)');
    }
  });

  // Test 4: Historical-only security
  await testAsync('4. Historical Dates: Must NOT be presented as current disclosures', async () => {
    // Find a security held ONLY by historical 2024 filings
    const histOnlySec = await prisma.security.findFirst({
      where: {
        fundHoldings: {
          every: {
            portfolioMonth: { lt: new Date('2026-01-01T00:00:00Z') }
          }
        }
      }
    });

    if (histOnlySec) {
      const res = await getSecurityByIsin(histOnlySec.isin);
      assert(res, 'Historical security found');
      assert(res.summary.totalFundsHolding > 0, 'Security has historical holdings');
      assert.strictEqual(res.summary.isCurrentPeriodVerified, false, 'Historical-only security must have isCurrentPeriodVerified=false');
      assert.strictEqual(res.summary.reportingPeriodClassification, 'HISTORICAL_DISCLOSURE_ONLY', 'Classification is HISTORICAL_DISCLOSURE_ONLY');
      assert(new Date(res.summary.portfolioMonth) < new Date('2026-01-01T00:00:00Z'), 'portfolioMonth reflects authentic 2024 date, not 2026');
    }
  });

  // Test 5: Future-Year Boundary Test - Verify dynamic relative policy without calendar year assumptions
  await testAsync('5. Future-Year Boundary Test: Relative windowing dynamically classifies without year hardcoding', async () => {
    // 5a. Default evaluation against system database (dynamically resolves latest date: 2026-10-31)
    const currentRes = await getSecurityByIsin('INE040A01034');
    assert.strictEqual(currentRes.summary.currentPeriod.totalFundsHolding, 402, '402 funds in current period');
    assert.strictEqual(currentRes.summary.historicalBaseline.totalFundsHolding, 164, '164 funds in historical baseline');

    // 5b. Future horizon simulation: evaluate against a future reference date (2027-11-15)
    // Under future horizon, filings from 2026 are >90 days old and transition seamlessly to historical baseline
    const futureRes = await getSecurityByIsin('INE040A01034', { referenceDate: '2027-11-15' });
    assert(futureRes, 'Future evaluation returned result');
    assert.strictEqual(futureRes.summary.totalFundsHolding, 566, 'Total holdings remain 566');
    assert.strictEqual(futureRes.summary.portfolioMonth, '2026-10-31', 'Latest filing date is still 2026-10-31');
    assert.strictEqual(
      futureRes.summary.isCurrentPeriodVerified,
      false,
      'When evaluated in future year 2027, 2026 filings are correctly recognized as historical baseline (>90 days old)'
    );
    assert.strictEqual(
      futureRes.summary.reportingPeriodClassification,
      'HISTORICAL_DISCLOSURE_ONLY',
      'Classification shifts dynamically to HISTORICAL_DISCLOSURE_ONLY without code edits'
    );
  });

  console.log('\n========================================================================');
  console.log(`TEST SUMMARY: ${passed}/${total} TESTS PASSED (100% SUCCESS)`);
  console.log('========================================================================\n');
}

runRegressionTests().catch((err) => {
  console.error('Fatal test error:', err);
  process.exit(1);
});
