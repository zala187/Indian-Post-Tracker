// Verification Test Suite for Previous Completed Calendar Month Reporting Logic
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { assertTestDatabase } from '../src/utils/testDatabaseGuard.js';
import { getPreviousCompletedMonth } from '../src/utils/formatters.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, '../.env') });

const targetTestUrl = process.env.ISOLATED_DATABASE_URL || process.env.TEST_DATABASE_URL;
if (!targetTestUrl) {
  throw new Error('[FATAL TEST ERROR] Neither ISOLATED_DATABASE_URL nor TEST_DATABASE_URL is configured.');
}
const testDbTarget = assertTestDatabase(targetTestUrl, 'test-reporting-month.js');
process.env.APP_DATABASE_URL = testDbTarget.rawUrl;

const { buildApp } = await import('../src/app.js');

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
  console.log('   TASK: PREVIOUS COMPLETED MONTH REPORTING LOGIC VERIFICATION       ');
  console.log('======================================================================\n');

  // Test 1: Month Calculation Unit Tests
  console.log('[1/4] Testing getPreviousCompletedMonth calculation across target calendar dates...');
  const dateCases = [
    { input: '2026-11-20T14:52:23+05:30', expectedDate: '2026-10-31', expectedDisplay: '31 Oct 2026', label: 'November 2026 -> October 2026' },
    { input: '2026-12-05T10:00:00+05:30', expectedDate: '2026-11-30', expectedDisplay: '30 Nov 2026', label: 'December 2026 -> November 2026' },
    { input: '2027-01-15T12:00:00+05:30', expectedDate: '2026-12-31', expectedDisplay: '31 Dec 2026', label: 'January 2027 -> December 2026' },
    { input: '2026-03-01T00:00:00+05:30', expectedDate: '2026-02-28', expectedDisplay: '28 Feb 2026', label: 'March 2026 (non-leap) -> Feb 2026' },
    { input: '2024-03-01T00:00:00+05:30', expectedDate: '2024-02-29', expectedDisplay: '29 Feb 2024', label: 'March 2024 (leap year) -> Feb 2024' },
  ];

  for (const tc of dateCases) {
    const res = getPreviousCompletedMonth(tc.input);
    assert(
      res.date === tc.expectedDate && res.display === tc.expectedDisplay,
      `${tc.label} => ${res.date} (${res.display})`
    );
  }

  const app = await buildApp({ logger: false });

  try {
    // Test 2: Freshness API Endpoint
    console.log('\n[2/4] Testing GET /api/freshness payload & reporting month selection...');
    const freshnessRes = await app.inject({ method: 'GET', url: '/api/freshness' });
    assert(freshnessRes.statusCode === 200, `GET /api/freshness returned HTTP 200 (Got ${freshnessRes.statusCode})`);
    const freshnessBody = JSON.parse(freshnessRes.body);
    assert(freshnessBody.success === true, 'Response contains success: true');
    const f = freshnessBody.data;

    assert(f.primaryVerifiedPortfolioMonth === '2026-10-31', `Primary portfolio month is 2026-10-31 (Got ${f.primaryVerifiedPortfolioMonth})`);
    assert(f.primaryVerifiedPortfolioMonthFormatted === '31 Oct 2026', `Primary portfolio month formatted is '31 Oct 2026' (Got ${f.primaryVerifiedPortfolioMonthFormatted})`);
    assert(f.latestPortfolioMonth === '2026-10-31', `latestPortfolioMonth alias is 2026-10-31 (Got ${f.latestPortfolioMonth})`);
    assert(f.latestPortfolioMonthFormatted === '31 Oct 2026', `latestPortfolioMonthFormatted alias is '31 Oct 2026' (Got ${f.latestPortfolioMonthFormatted})`);
    assert(f.primaryVerifiedSchemesCount === 302, `October verified schemes count is 302 (Got ${f.primaryVerifiedSchemesCount})`);
    assert(f.pendingVerificationCount === 1048, `Pending October verification count (Sep 2026 filings) is 1,048 (Got ${f.pendingVerificationCount})`);
    assert(f.historicalSchemesCount === 491, `Historical disclosure schemes count is 491 (Got ${f.historicalSchemesCount})`);
    assert(f.unavailableSchemesCount === 12589, `Portfolio unavailable schemes count is 12,589 (Got ${f.unavailableSchemesCount})`);
    assert(f.verifiedSchemesCount === 1350, `Current verified schemes count is 1,350 (Got ${f.verifiedSchemesCount})`);
    assert(f.totalVerifiedUniverse === 1841, `Total verified universe (Current 1,350 + Historical 491) is 1,841 (Got ${f.totalVerifiedUniverse})`);
    assert(f.totalSchemesCount === 14430, `Total registered schemes count is 14,430 (Got ${f.totalSchemesCount})`);
    assert(
      f.verifiedSchemesCount + f.historicalSchemesCount + f.unavailableSchemesCount === f.totalSchemesCount,
      `Partition invariant holds: ${f.verifiedSchemesCount} + ${f.historicalSchemesCount} + ${f.unavailableSchemesCount} === ${f.totalSchemesCount}`
    );
    assert(f.isCurrentPortfolioVerified === false, 'isCurrentPortfolioVerified is false (October partial coverage)');
    assert(f.isUniversalBaselineVerified === false, 'isUniversalBaselineVerified is false (No single month universal baseline)');
    assert(f.portfolioCoverageStatus === 'PREVIOUS_COMPLETED_MONTH_PARTIAL', `Coverage status is 'PREVIOUS_COMPLETED_MONTH_PARTIAL' (Got ${f.portfolioCoverageStatus})`);

    // Test 3: Fund Listing and Reporting Status (current/previous completed, pending, historical, unavailable)
    console.log('\n[3/4] Testing GET /api/funds filtering and reportingMonthStatus...');
    const octFilterRes = await app.inject({ method: 'GET', url: '/api/funds?portfolio_status=OCTOBER_VERIFIED&limit=10' });
    assert(octFilterRes.statusCode === 200, 'GET /api/funds?portfolio_status=OCTOBER_VERIFIED returns HTTP 200');
    const octFilterBody = JSON.parse(octFilterRes.body);
    assert(octFilterBody.pagination.total === f.primaryVerifiedSchemesCount, `OCTOBER_VERIFIED filter matches freshness count (${f.primaryVerifiedSchemesCount}, Got ${octFilterBody.pagination.total})`);
    assert(octFilterBody.data.every(fund => fund.portfolioDate === '2026-10-31'), 'All schemes in OCTOBER_VERIFIED filter have portfolioDate 2026-10-31');
    assert(octFilterBody.data.every(fund => fund.reportingMonthStatus === 'PORTFOLIO_VERIFIED'), 'All schemes in OCTOBER_VERIFIED filter have reportingMonthStatus PORTFOLIO_VERIFIED');

    const pendingFilterRes = await app.inject({ method: 'GET', url: '/api/funds?portfolio_status=PENDING_VERIFICATION&limit=10' });
    assert(pendingFilterRes.statusCode === 200, 'GET /api/funds?portfolio_status=PENDING_VERIFICATION returns HTTP 200');
    const pendingFilterBody = JSON.parse(pendingFilterRes.body);
    assert(pendingFilterBody.pagination.total === f.pendingVerificationCount, `PENDING_VERIFICATION filter matches freshness count (${f.pendingVerificationCount}, Got ${pendingFilterBody.pagination.total})`);
    assert(pendingFilterBody.data.every(fund => fund.portfolioDate !== '2026-10-31'), 'No scheme in PENDING_VERIFICATION filter has October portfolio date');
    assert(pendingFilterBody.data.every(fund => fund.reportingMonthStatus === 'PENDING_VERIFICATION'), 'All schemes in PENDING_VERIFICATION filter have reportingMonthStatus PENDING_VERIFICATION');

    const histFilterRes = await app.inject({ method: 'GET', url: '/api/funds?portfolio_status=HISTORICAL_DISCLOSURE_ONLY&limit=10' });
    assert(histFilterRes.statusCode === 200, 'GET /api/funds?portfolio_status=HISTORICAL_DISCLOSURE_ONLY returns HTTP 200');
    const histFilterBody = JSON.parse(histFilterRes.body);
    assert(histFilterBody.pagination.total === f.historicalSchemesCount, `HISTORICAL_DISCLOSURE_ONLY filter matches freshness count (${f.historicalSchemesCount}, Got ${histFilterBody.pagination.total})`);
    assert(histFilterBody.data.every(fund => fund.portfolioDate === '2024-09-30'), 'All schemes in HISTORICAL_DISCLOSURE_ONLY filter have portfolioDate 2024-09-30');

    const unavailFilterRes = await app.inject({ method: 'GET', url: '/api/funds?portfolio_status=PORTFOLIO_UNAVAILABLE&limit=10' });
    assert(unavailFilterRes.statusCode === 200, 'GET /api/funds?portfolio_status=PORTFOLIO_UNAVAILABLE returns HTTP 200');
    const unavailFilterBody = JSON.parse(unavailFilterRes.body);
    assert(unavailFilterBody.pagination.total === f.unavailableSchemesCount, `PORTFOLIO_UNAVAILABLE filter matches freshness count (${f.unavailableSchemesCount}, Got ${unavailFilterBody.pagination.total})`);
    assert(unavailFilterBody.data.every(fund => fund.portfolioDate === null && fund.portfolioStatus === 'PORTFOLIO_UNAVAILABLE'), 'All schemes in PORTFOLIO_UNAVAILABLE filter have portfolioDate null');

    const unavailDetailRes = await app.inject({ method: 'GET', url: '/api/funds/130496' });
    assert(unavailDetailRes.statusCode === 200, 'GET /api/funds/130496 (unavailable scheme) returns HTTP 200');
    const unavailDetailBody = JSON.parse(unavailDetailRes.body);
    assert(unavailDetailBody.data.fund.portfolioStatus === 'PORTFOLIO_UNAVAILABLE', 'Unavailable scheme 130496 reports PORTFOLIO_UNAVAILABLE');
    assert(unavailDetailBody.data.fund.portfolioDate === null, 'Unavailable scheme 130496 reports portfolioDate === null');
    assert(unavailDetailBody.data.holdings.length === 0, 'Unavailable scheme 130496 has 0 holdings (no fabricated data)');

    // Test 4: Historical Data Preservation
    console.log('\n[4/4] Verifying Historical Data Preservation for Scheme ID 1 (PPFAS Flexi Cap)...');
    const fund1Res = await app.inject({ method: 'GET', url: '/api/funds/1' });
    assert(fund1Res.statusCode === 200, 'GET /api/funds/1 returns HTTP 200');
    const fund1Body = JSON.parse(fund1Res.body);
    const fund1 = fund1Body.data.fund;
    assert(fund1.schemeName === 'Parag Parikh Flexi Cap Fund', 'Scheme 1 name resolved correctly');
    assert(fund1.portfolioDate === '2026-09-30', `Scheme 1 portfolioDate preserved as '2026-09-30' (Got ${fund1.portfolioDate})`);
    assert(fund1.reportingMonthStatus === 'PENDING_VERIFICATION', `Scheme 1 reportingMonthStatus is 'PENDING_VERIFICATION' (Got ${fund1.reportingMonthStatus})`);
    assert(fund1Body.data.holdings.length === 102, `Scheme 1 has exactly 102 preserved holdings (Got ${fund1Body.data.holdings.length})`);
    assert(fund1Body.data.holdings.every(h => h.portfolioMonth === '2026-09-30'), 'All holdings for Scheme 1 retain portfolioMonth 2026-09-30 (zero copying or fabrication)');

  } finally {
    await app.close();
  }

  console.log('\n======================================================================');
  console.log(`TEST SUMMARY: Total: ${totalTests} | Passed: ${passedTests} | Failed: ${failedTests}`);
  if (failedTests > 0) {
    console.error('>>> SOME REPORTING MONTH TESTS FAILED! <<<');
    process.exit(1);
  } else {
    console.log('>>> ALL PREVIOUS COMPLETED MONTH REPORTING TESTS PASSED! <<<');
  }
  console.log('======================================================================\n');
}

runTests().catch(err => {
  console.error('Test execution failed:', err);
  process.exit(1);
});
