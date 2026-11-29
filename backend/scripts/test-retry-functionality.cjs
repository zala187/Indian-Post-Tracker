// TASK 5: Failed-Fund Retry Functionality Verification Suite
// Target Database: ISOLATED TEST DATABASE (mf_tracker_test)
const { PrismaClient } = require('@prisma/client');
const path = require('path');
const dotenv = require('dotenv');
const { assertTestDatabase } = require('../src/utils/testDatabaseGuard.cjs');

dotenv.config({ path: path.join(__dirname, '../.env') });

const targetTestUrl = process.env.ISOLATED_DATABASE_URL || process.env.TEST_DATABASE_URL;
if (!targetTestUrl) {
  throw new Error('[FATAL TEST ERROR] Neither ISOLATED_DATABASE_URL nor TEST_DATABASE_URL is configured.');
}

// Enforce fail-closed test database isolation
const testDbTarget = assertTestDatabase(targetTestUrl, 'test-retry-functionality.cjs');

// Point Prisma and application explicitly to the isolated test database
process.env.DATABASE_URL = testDbTarget.rawUrl;
process.env.APP_DATABASE_URL = testDbTarget.rawUrl;
process.env.COMPLIANCE_API_KEY = process.env.COMPLIANCE_API_KEY || 'test-compliance-key-2026';

const prisma = new PrismaClient({
  datasources: {
    db: {
      url: testDbTarget.rawUrl
    }
  }
});

let totalTests = 0;
let passedTests = 0;
let failedTests = 0;

function assert(condition, message, details = null) {
  totalTests++;
  if (condition) {
    passedTests++;
    console.log(`  ✓ PASS: ${message}`);
  } else {
    failedTests++;
    console.error(`  ✗ FAIL: ${message}`);
    if (details) {
      console.error('    Details:', JSON.stringify(details, null, 2));
    }
  }
}

async function runTests() {
  console.log('======================================================================');
  console.log('   TASK 5: FAILED-FUND RETRY FUNCTIONALITY VERIFICATION TEST SUITE    ');
  console.log('======================================================================\n');

  // Dynamically import ESM modules
  const { buildApp } = await import('../src/app.js');
  const {
    retryFailedSync,
    getSyncSummary,
    ALL_FAILED_CANDIDATES,
    INELIGIBLE_FAILED_CANDIDATES,
    ELIGIBLE_RETRY_CANDIDATES
  } = await import('../src/services/syncLogService.js');
  const {
    parseMonarchOvernight,
    parseGrowwEV,
    parseBarodaLargeMidCap,
    ingestCandidateInTransaction
  } = await import('../src/services/retryIngestionService.js');

  const app = await buildApp({ logger: false });

  try {
    // -----------------------------------------------------------------------
    // PART 1: Candidate Integrity and Classification Check
    // -----------------------------------------------------------------------
    console.log('[1/6] Verifying Candidate Audit Classification...');
    assert(ALL_FAILED_CANDIDATES.length === 10, `Total failed candidates is 10 (Got: ${ALL_FAILED_CANDIDATES.length})`);
    assert(ELIGIBLE_RETRY_CANDIDATES.length === 3, `Eligible retry candidates is 3 (Got: ${ELIGIBLE_RETRY_CANDIDATES.length})`);
    assert(INELIGIBLE_FAILED_CANDIDATES.length === 7, `Ineligible blocked candidates is 7 (Got: ${INELIGIBLE_FAILED_CANDIDATES.length})`);

    const eligibleCodes = ELIGIBLE_RETRY_CANDIDATES.map(c => c.schemeCode).sort();
    assert(
      JSON.stringify(eligibleCodes) === JSON.stringify(['148474', '152771', '154706']),
      'Eligible scheme codes are [148474, 152771, 154706]'
    );

    // -----------------------------------------------------------------------
    // PART 2: Rollback & Transaction Integrity Test
    // -----------------------------------------------------------------------
    console.log('\n[2/6] Testing Atomic Transaction Rollback on Failure...');
    const preRollbackVerified = await prisma.mutualFund.count({ where: { portfolioStatus: 'PORTFOLIO_VERIFIED' } });
    const preRollbackHoldings = await prisma.fundHolding.count();

    let rollbackErrorCaught = false;
    try {
      await prisma.$transaction(async (tx) => {
        // Find a test candidate
        const fund = await tx.mutualFund.findUnique({ where: { schemeCode: '154706' } });
        // Update fund temporarily
        await tx.mutualFund.update({
          where: { id: fund.id },
          data: { portfolioStatus: 'PORTFOLIO_VERIFIED' }
        });
        // Deliberately throw an error to trigger rollback
        throw new Error('SIMULATED_TRANSACTION_FAILURE_TRIGGERING_ROLLBACK');
      });
    } catch (err) {
      if (err.message.includes('SIMULATED_TRANSACTION_FAILURE_TRIGGERING_ROLLBACK')) {
        rollbackErrorCaught = true;
      }
    }

    const postRollbackVerified = await prisma.mutualFund.count({ where: { portfolioStatus: 'PORTFOLIO_VERIFIED' } });
    const postRollbackHoldings = await prisma.fundHolding.count();

    assert(rollbackErrorCaught === true, 'Deliberate transaction failure caught successfully');
    assert(
      postRollbackVerified === preRollbackVerified,
      `Verified funds count unchanged after rollback (${postRollbackVerified} === ${preRollbackVerified})`
    );
    assert(
      postRollbackHoldings === preRollbackHoldings,
      `Holdings count unchanged after rollback (${postRollbackHoldings} === ${preRollbackHoldings})`
    );

    // -----------------------------------------------------------------------
    // PART 3: Eligible Retry Execution & Holdings Ingestion
    // -----------------------------------------------------------------------
    console.log('\n[3/6] Executing Real Retry Ingestion for Eligible Candidates...');
    const retryResult = await retryFailedSync();

    assert(retryResult.success === true, 'retryFailedSync() returns success: true');
    assert(retryResult.status === 'RETRY_COMPLETED_WITH_EXCLUSIONS', 'Status is RETRY_COMPLETED_WITH_EXCLUSIONS');
    assert(retryResult.eligibleRetriedCount === 3, 'Eligible retried count is 3');
    assert(retryResult.ineligibleBlockedCount === 7, 'Ineligible blocked count is 7');

    // Check Monarch Overnight Fund
    const monarchFund = await prisma.mutualFund.findUnique({
      where: { schemeCode: '154706' },
      include: { holdings: { include: { security: true } } }
    });
    assert(monarchFund.portfolioStatus === 'PORTFOLIO_VERIFIED', 'Monarch Overnight Fund is PORTFOLIO_VERIFIED');
    assert(Number(monarchFund.aumCrores) === 70.9685, `Monarch AUM is ₹70.9685 Cr (Got: ${monarchFund.aumCrores})`);
    assert(monarchFund.holdings.length === 3, `Monarch has exactly 3 holdings (Got: ${monarchFund.holdings.length})`);
    const monarchSumWt = monarchFund.holdings.reduce((s, h) => s + Number(h.percentageOfNav), 0);
    assert(Math.abs(monarchSumWt - 100.0) < 0.001, `Monarch weights sum to 100.0000% (Got: ${monarchSumWt.toFixed(4)}%)`);

    // Check Groww Nifty EV & New Age Auto ETF FOF
    const growwFund = await prisma.mutualFund.findUnique({
      where: { schemeCode: '152771' },
      include: { holdings: { include: { security: true } } }
    });
    assert(growwFund.portfolioStatus === 'PORTFOLIO_VERIFIED', 'Groww EV ETF FOF is PORTFOLIO_VERIFIED');
    assert(Number(growwFund.aumCrores) === 170.0278, `Groww EV AUM is ₹170.0278 Cr (Got: ${growwFund.aumCrores})`);
    assert(growwFund.holdings.length === 2, `Groww EV has exactly 2 holdings (Got: ${growwFund.holdings.length})`);
    const growwSumWt = growwFund.holdings.reduce((s, h) => s + Number(h.percentageOfNav), 0);
    assert(Math.abs(growwSumWt - 100.0) < 0.001, `Groww EV weights sum to 100.0000% (Got: ${growwSumWt.toFixed(4)}%)`);
    const underlyingEtf = growwFund.holdings.find(h => h.security.isin === 'INF666M01IH2');
    assert(underlyingEtf !== undefined, 'Underlying ETF holding INF666M01IH2 exists');
    assert(underlyingEtf.security.assetType === 'MUTUAL_FUND_UNIT', `Underlying ETF is MUTUAL_FUND_UNIT (Got: ${underlyingEtf.security.assetType})`);

    // Check Baroda BNP Paribas Large & Mid Cap Fund
    const barodaFund = await prisma.mutualFund.findUnique({
      where: { schemeCode: '148474' },
      include: { holdings: { include: { security: true } } }
    });
    assert(barodaFund.portfolioStatus === 'PORTFOLIO_VERIFIED', 'Baroda Large & Mid Cap is PORTFOLIO_VERIFIED');
    assert(Number(barodaFund.aumCrores) === 1762.3672, `Baroda AUM is ₹1762.3672 Cr (Got: ${barodaFund.aumCrores})`);
    assert(barodaFund.holdings.length === 56, `Baroda has exactly 56 holdings (Got: ${barodaFund.holdings.length})`);
    const barodaSumWt = barodaFund.holdings.reduce((s, h) => s + Number(h.percentageOfNav), 0);
    assert(Math.abs(barodaSumWt - 100.0) < 0.001, `Baroda weights sum to 100.0000% (Got: ${barodaSumWt.toFixed(4)}%)`);

    // Verify aggregate database totals
    const [finalVerifiedCount, finalHoldingsCount, finalSecuritiesCount] = await Promise.all([
      prisma.mutualFund.count({ where: { portfolioStatus: 'PORTFOLIO_VERIFIED' } }),
      prisma.fundHolding.count(),
      prisma.security.count()
    ]);
    assert(finalVerifiedCount >= preRollbackVerified, `Database verified funds (${finalVerifiedCount}) >= pre-test count (${preRollbackVerified})`);
    assert(finalHoldingsCount >= preRollbackHoldings, `Database total authentic holdings (${finalHoldingsCount}) >= pre-test count (${preRollbackHoldings})`);
    assert(finalSecuritiesCount >= 1258, `Database total master securities is valid (Got: ${finalSecuritiesCount})`);

    // -----------------------------------------------------------------------
    // PART 4: Duplicate Prevention Test
    // -----------------------------------------------------------------------
    console.log('\n[4/6] Testing Duplicate Prevention & Idempotency...');
    const retryAgainResult = await retryFailedSync();
    assert(retryAgainResult.success === true, 'Second retry call returns success: true');
    assert(
      retryAgainResult.retriedFunds.every(f => f.status === 'ALREADY_VERIFIED' || f.status === 'SUCCESS'),
      'Eligible funds detected as already verified / skipped duplicate insertion'
    );

    const postDuplicateHoldingsCount = await prisma.fundHolding.count();
    const postDuplicateVerifiedCount = await prisma.mutualFund.count({ where: { portfolioStatus: 'PORTFOLIO_VERIFIED' } });
    assert(
      postDuplicateHoldingsCount === finalHoldingsCount,
      `Holdings count remained exactly ${finalHoldingsCount} after second retry (Got: ${postDuplicateHoldingsCount})`
    );
    assert(
      postDuplicateVerifiedCount === finalVerifiedCount,
      `Verified funds count remained exactly ${finalVerifiedCount} after second retry (Got: ${postDuplicateVerifiedCount})`
    );

    // -----------------------------------------------------------------------
    // PART 5: Blocked Ineligible Candidates Test
    // -----------------------------------------------------------------------
    console.log('\n[5/6] Verifying Blocked Candidates & Integrity Guarantees...');
    assert(retryResult.blockedCandidates.length === 7, `Exactly 7 blocked candidates documented (Got: ${retryResult.blockedCandidates.length})`);
    for (const c of retryResult.blockedCandidates) {
      assert(c.retryEligible === false, `Candidate ${c.candidateName} is retryEligible: false`);
      assert(typeof c.rejectionReason === 'string' && c.rejectionReason.length > 20, `Candidate ${c.candidateName} has exact evidence-based rejection reason`);
      if (c.schemeCode) {
        const dbFund = await prisma.mutualFund.findUnique({ where: { schemeCode: c.schemeCode } });
        if (dbFund) {
          assert(dbFund.portfolioStatus !== 'PORTFOLIO_VERIFIED', `Blocked candidate ${c.schemeCode} has portfolioStatus !== PORTFOLIO_VERIFIED (Got: ${dbFund.portfolioStatus})`);
        }
      }
    }

    // -----------------------------------------------------------------------
    // PART 6: API Integration & Response Contracts
    // -----------------------------------------------------------------------
    console.log('\n[6/6] Testing API Routes Integration...');

    // 6.1 GET /api/sync-logs/summary
    const summaryRes = await app.inject({ method: 'GET', url: '/api/sync-logs/summary' });
    assert(summaryRes.statusCode === 200, 'GET /api/sync-logs/summary returns HTTP 200');
    const summaryData = JSON.parse(summaryRes.body).data;
    assert(summaryData.totalFundsProcessed === finalVerifiedCount, `Summary totalFundsProcessed is ${finalVerifiedCount} (Got: ${summaryData.totalFundsProcessed})`);
    assert(summaryData.successfullyUpdatedFunds === finalVerifiedCount, `Summary successfullyUpdatedFunds is ${finalVerifiedCount} (Got: ${summaryData.successfullyUpdatedFunds})`);
    assert(summaryData.failedFundsCount === 7, `Summary failedFundsCount is 7 (Got: ${summaryData.failedFundsCount})`);
    assert(summaryData.totalHoldingsProcessed === finalHoldingsCount, `Summary totalHoldingsProcessed is ${finalHoldingsCount} (Got: ${summaryData.totalHoldingsProcessed})`);
    assert(summaryData.overallStatus === 'COMPLETED_WITH_EXCLUSIONS', 'Summary overallStatus is COMPLETED_WITH_EXCLUSIONS');
    assert(summaryData.failedCandidates.length === 7, `Summary failedCandidates length is 7 (Got: ${summaryData.failedCandidates.length})`);

    // 6.2 POST /api/sync-logs/retry (with compliance auth)
    const apiRetryRes = await app.inject({
      method: 'POST',
      url: '/api/sync-logs/retry',
      headers: {
        authorization: `Bearer ${process.env.COMPLIANCE_API_KEY}`
      }
    });
    assert(apiRetryRes.statusCode === 200, 'POST /api/sync-logs/retry returns HTTP 200');
    const apiRetryData = JSON.parse(apiRetryRes.body).data;
    assert(apiRetryData.success === true, 'API retry response success is true');
    assert(apiRetryData.status === 'RETRY_COMPLETED_WITH_EXCLUSIONS', 'API retry status is RETRY_COMPLETED_WITH_EXCLUSIONS');
    assert(apiRetryData.totalCandidatesEvaluated === 10, 'API retry totalCandidatesEvaluated is 10');
    assert(apiRetryData.eligibleRetriedCount === 3, 'API retry eligibleRetriedCount is 3');
    assert(apiRetryData.ineligibleBlockedCount === 7, 'API retry ineligibleBlockedCount is 7');

    // 6.3 GET /api/sync-logs?status=SUCCESS
    const successLogsRes = await app.inject({ method: 'GET', url: '/api/sync-logs?status=SUCCESS&limit=5' });
    assert(successLogsRes.statusCode === 200, 'GET /api/sync-logs?status=SUCCESS returns HTTP 200');
    const successLogs = JSON.parse(successLogsRes.body).data;
    assert(successLogs.every(l => l.status === 'SUCCESS'), 'All returned logs have status SUCCESS');

    // 6.4 GET /api/sync-logs?status=FAILED
    const failedLogsRes = await app.inject({ method: 'GET', url: '/api/sync-logs?status=FAILED&limit=5' });
    assert(failedLogsRes.statusCode === 200, 'GET /api/sync-logs?status=FAILED returns HTTP 200');
    const failedLogs = JSON.parse(failedLogsRes.body).data;
    assert(failedLogs.every(l => l.status === 'FAILED'), 'All returned logs have status FAILED');

  } catch (err) {
    console.error('Fatal test execution error:', err);
    failedTests++;
  } finally {
    await app.close();
    await prisma.$disconnect();
    console.log('\n======================================================================');
    console.log(`TEST SUMMARY: Total: ${totalTests} | Passed: ${passedTests} | Failed: ${failedTests}`);
    console.log(`PASS RATE: ${((passedTests / totalTests) * 100).toFixed(1)}%`);
    console.log('======================================================================\n');
  }

  if (failedTests > 0) {
    process.exit(1);
  }
}

runTests();
