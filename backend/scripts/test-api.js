// Task 2: Comprehensive API Test & Verification Script
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { assertTestDatabase } from '../src/utils/testDatabaseGuard.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, '../.env') });

// Enforce fail-closed test isolation
const targetTestUrl = process.env.ISOLATED_DATABASE_URL || process.env.TEST_DATABASE_URL;
if (!targetTestUrl) {
  throw new Error('[FATAL TEST ERROR] Neither ISOLATED_DATABASE_URL nor TEST_DATABASE_URL is configured.');
}
const testDbTarget = assertTestDatabase(targetTestUrl, 'test-api.js');
process.env.APP_DATABASE_URL = testDbTarget.rawUrl;

// Dynamically import app and prisma after environment variables are isolated
const { buildApp } = await import('../src/app.js');
const { default: prisma } = await import('../src/prisma.js');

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

async function runApiTests() {
  console.log('======================================================================');
  console.log('   TASK 2: BACKEND API DEVELOPMENT - VERIFICATION TEST SUITE         ');
  console.log('======================================================================\n');

  const app = await buildApp({ logger: false });

  try {
    // -----------------------------------------------------------------------
    // TEST 1: Health Check Endpoint (GET /api/health)
    // -----------------------------------------------------------------------
    console.log('[1/6] Testing GET /api/health...');
    const healthRes = await app.inject({
      method: 'GET',
      url: '/api/health',
    });

    assert(healthRes.statusCode === 200, `Health check returned HTTP 200 (Got ${healthRes.statusCode})`);
    const healthBody = JSON.parse(healthRes.body);
    assert(healthBody.status === 'healthy', "Health payload status is 'healthy'");
    assert(healthBody.database.status === 'connected', "Database status is 'connected'");
    assert(healthBody.database.target === testDbTarget.dbName, `Target database is '${testDbTarget.dbName}'`);

    // -----------------------------------------------------------------------
    // TEST 2: Mutual Funds Listing (GET /api/funds)
    // -----------------------------------------------------------------------
    console.log('\n[2/6] Testing GET /api/funds (Search, Filters, Sort, Pagination)...');

    // 2.1 Default listing
    const fundsRes = await app.inject({ method: 'GET', url: '/api/funds' });
    assert(fundsRes.statusCode === 200, 'GET /api/funds returns HTTP 200');
    const fundsBody = JSON.parse(fundsRes.body);
    assert(fundsBody.success === true, 'Response contains success: true');
    assert(Array.isArray(fundsBody.data), 'Response data is an array');
    assert(fundsBody.pagination.total >= 14000, `Total funds in pagination is >= 14,000 (Got ${fundsBody.pagination.total})`);
    assert(fundsBody.pagination.page === 1, 'Default page is 1');
    assert(fundsBody.pagination.limit === 25, 'Default limit is 25');
    assert(fundsBody.data.length === 25, `Returned 25 funds in default page (Got ${fundsBody.data.length})`);
    assert(fundsBody.data[0].isDemoData !== undefined, 'Fund record has isDemoData indicator');
    assert(fundsBody.data.every((f) => f.isDemoData === false), 'All active funds are authentic verified live data (isDemoData: false)');

    // 2.2 Search by fund name
    const searchNameRes = await app.inject({
      method: 'GET',
      url: '/api/funds?search=Parag%20Parikh%20Flexi',
    });
    const searchNameBody = JSON.parse(searchNameRes.body);
    assert(searchNameRes.statusCode === 200, "Search by name 'Parag Parikh Flexi' returns HTTP 200");
    assert(
      searchNameBody.data.some((f) => f.schemeCode === '122639'),
      "Search found Parag Parikh Flexi Cap Fund (AMFI: 122639)"
    );

    // 2.3 Search by AMFI code
    const searchCodeRes = await app.inject({
      method: 'GET',
      url: '/api/funds?search=118989',
    });
    const searchCodeBody = JSON.parse(searchCodeRes.body);
    assert(searchCodeRes.statusCode === 200, "Search by code '118989' returns HTTP 200");
    assert(
      searchCodeBody.data.length === 1 && searchCodeBody.data[0].isin === 'INF179K01XQ0',
      "Search found HDFC Mid Cap Fund (ISIN: INF179K01XQ0)"
    );

    // 2.4 Filter by AMC
    const amcRes = await app.inject({
      method: 'GET',
      url: '/api/funds?amc=sbi-mf',
    });
    const amcBody = JSON.parse(amcRes.body);
    assert(amcRes.statusCode === 200, "Filter by AMC 'sbi-mf' returns HTTP 200");
    assert(
      amcBody.data.length >= 1 && amcBody.data.every((f) => f.amc.code === 'sbi-mf'),
      'Returned SBI Mutual Fund scheme(s)'
    );

    // 2.5 Filter by Category
    const catRes = await app.inject({
      method: 'GET',
      url: '/api/funds?category=Mid',
    });
    const catBody = JSON.parse(catRes.body);
    assert(catRes.statusCode === 200, "Filter by category 'Mid' returns HTTP 200");
    assert(
      catBody.data.length >= 2 && catBody.data.every((f) => f.category.toLowerCase().includes('mid')),
      'Returned Mid Cap Funds'
    );

    // 2.6 Filter by AUM (min_aum >= 50,000 Crores)
    const aumRes = await app.inject({
      method: 'GET',
      url: '/api/funds?min_aum=50000',
    });
    const aumBody = JSON.parse(aumRes.body);
    assert(aumRes.statusCode === 200, "Filter by min_aum=50000 returns HTTP 200");
    assert(
      aumBody.data.length >= 2 && aumBody.data.every((f) => f.aumCrores >= 50000),
      `Returned >= 2 funds with AUM >= 50,000 Cr (Got ${aumBody.data.length} funds)`
    );

    // 2.7 Filter by Expense Ratio (max_expense_ratio <= 0.70%)
    const terRes = await app.inject({
      method: 'GET',
      url: '/api/funds?max_expense_ratio=0.70',
    });
    const terBody = JSON.parse(terRes.body);
    assert(terRes.statusCode === 200, "Filter by max_expense_ratio=0.70 returns HTTP 200");
    assert(
      terBody.data.length >= 1 && terBody.data.every((f) => f.expenseRatio <= 0.70),
      `Returned low-expense fund (PPFAS Flexi Cap 0.62%)`
    );

    // 2.8 Sorting by AUM ascending
    const sortAscRes = await app.inject({
      method: 'GET',
      url: '/api/funds?sort_by=aum&sort_order=asc',
    });
    const sortAscBody = JSON.parse(sortAscRes.body);
    assert(
      sortAscBody.data[0].aumCrores <= sortAscBody.data[1].aumCrores,
      `Sort by AUM ASC verified (First fund AUM: ₹${sortAscBody.data[0].aumCrores} Cr <= Second: ₹${sortAscBody.data[1].aumCrores} Cr)`
    );

    // 2.9 Sorting by Expense Ratio descending
    const sortTerRes = await app.inject({
      method: 'GET',
      url: '/api/funds?sort_by=expense_ratio&sort_order=desc',
    });
    const sortTerBody = JSON.parse(sortTerRes.body);
    assert(
      sortTerBody.data[0].expenseRatio >= sortTerBody.data[1].expenseRatio,
      `Sort by TER DESC verified (First fund TER: ${sortTerBody.data[0].expenseRatio}% >= Second: ${sortTerBody.data[1].expenseRatio}%)`
    );

    // 2.10 Pagination (limit=2, page=2)
    const pageRes = await app.inject({
      method: 'GET',
      url: '/api/funds?limit=2&page=2',
    });
    const pageBody = JSON.parse(pageRes.body);
    assert(pageBody.data.length === 2, 'Pagination limit=2 returned 2 items');
    assert(pageBody.pagination.page === 2, 'Pagination page number is 2');
    assert(pageBody.pagination.totalPages >= 3, 'Total pages is >= 3 for >= 6 items with limit 2');
    assert(pageBody.pagination.hasPrev === true, 'Pagination hasPrev is true');
    assert(pageBody.pagination.hasNext === true, 'Pagination hasNext is true');

    // -----------------------------------------------------------------------
    // TEST 3: Fund Detail Endpoint (GET /api/funds/:id)
    // -----------------------------------------------------------------------
    console.log('\n[3/6] Testing GET /api/funds/:id...');

    // 3.1 Fetch by Numeric ID = 1 (Parag Parikh Flexi Cap)
    const fundDetailRes = await app.inject({
      method: 'GET',
      url: '/api/funds/1',
    });
    assert(fundDetailRes.statusCode === 200, 'GET /api/funds/1 returns HTTP 200');
    const fundDetailBody = JSON.parse(fundDetailRes.body);
    const fund = fundDetailBody.data.fund;
    assert(fund.schemeCode === '122639', "Fund AMFI code is '122639'");
    assert(fund.amc.code === 'ppfas-mf', "AMC code is 'ppfas-mf'");
    assert(fund.portfolioMonth === '2026-09-30', "Portfolio month is '2026-09-30'");
    assert(Boolean(fund.exitLoad), 'Exit load terms present');
    assert(Boolean(fund.fundManager), 'Fund manager present');
    assert(fund.benchmark === 'NIFTY 500 TRI', 'Benchmark is NIFTY 500 TRI');
    assert(typeof fund.latestNav === 'number' && fund.latestNav > 0, `NAV is positive number (Got ${fund.latestNav})`);

    // Holdings inspection
    const holdings = fundDetailBody.data.holdings;
    assert(Array.isArray(holdings) && holdings.length >= 9, `Fund has >= 9 holdings (Got ${holdings.length})`);
    assert(holdings[0].marketValueInInr > 0, 'Holding has valid positive market value');
    assert(holdings[0].percentageOfNav > 0, 'Holding has valid percentage of NAV');
    assert(Boolean(holdings[0].isin), 'Holding contains security ISIN');
    assert(Boolean(holdings[0].name), 'Holding contains security Name');

    // Allocation summary inspection
    const allocSummary = fundDetailBody.data.allocationSummary;
    assert(Array.isArray(allocSummary) && allocSummary.length > 0, 'Allocation summary is non-empty array');
    const totalAllocPct = allocSummary.reduce((acc, curr) => acc + curr.percentageOfNav, 0);
    assert(
      Math.abs(totalAllocPct - 100) < 5.0,
      `Allocation summary weights sum close to 100% (Sum: ${totalAllocPct.toFixed(2)}%)`
    );

    // 3.2 Fetch by AMFI Scheme Code '118989' (HDFC Mid Cap Fund)
    const schemeCodeRes = await app.inject({
      method: 'GET',
      url: '/api/funds/118989',
    });
    assert(schemeCodeRes.statusCode === 200, 'GET /api/funds/118989 returns HTTP 200 by AMFI scheme code');
    const schemeCodeBody = JSON.parse(schemeCodeRes.body);
    assert(schemeCodeBody.data.fund.schemeCode === '118989', 'Resolved HDFC Mid Cap Fund by scheme code');
    assert(schemeCodeBody.data.fund.isin === 'INF179K01XQ0', 'HDFC Mid Cap Fund has verified ISIN INF179K01XQ0');
    assert(schemeCodeBody.data.holdings.length >= 70, `HDFC Mid Cap Fund has >= 70 holdings (Got ${schemeCodeBody.data.holdings.length})`);
    assert(['2026-09-30', '2026-10-31'].includes(schemeCodeBody.data.fund.portfolioMonth), `HDFC Mid Cap Fund portfolio month is valid (Got ${schemeCodeBody.data.fund.portfolioMonth})`);

    // 3.2b Fetch by AMFI Scheme Code '119018' (HDFC Large Cap)
    const scheme119018Res = await app.inject({
      method: 'GET',
      url: '/api/funds/119018',
    });
    assert(scheme119018Res.statusCode === 200, 'GET /api/funds/119018 returns HTTP 200 for HDFC Large Cap Fund');
    const scheme119018Body = JSON.parse(scheme119018Res.body);
    assert(scheme119018Body.data.fund.schemeName === 'HDFC Large Cap Fund', 'Resolved HDFC Large Cap Fund name');
    assert(scheme119018Body.data.holdings.length >= 45, `HDFC Large Cap Fund has >= 45 holdings (Got ${scheme119018Body.data.holdings.length})`);

    // 3.3 Missing Fund ID (404 Not Found)
    const missingFundRes = await app.inject({
      method: 'GET',
      url: '/api/funds/999999',
    });
    assert(missingFundRes.statusCode === 404, 'GET /api/funds/999999 returns HTTP 404');
    const missingFundBody = JSON.parse(missingFundRes.body);
    assert(missingFundBody.success === false, '404 response contains success: false');
    assert(missingFundBody.error.code === 'FUND_NOT_FOUND', "Error code is 'FUND_NOT_FOUND'");

    // -----------------------------------------------------------------------
    // TEST 4: Security Details & Reverse Cross-Holdings (GET /api/securities/:isin)
    // -----------------------------------------------------------------------
    console.log('\n[4/6] Testing GET /api/securities/:isin (Cross-Holding Lookups)...');

    // 4.1 Stock Security (HDFC Bank Limited - INE040A01034)
    const secRes = await app.inject({
      method: 'GET',
      url: '/api/securities/INE040A01034',
    });
    assert(secRes.statusCode === 200, 'GET /api/securities/INE040A01034 returns HTTP 200');
    const secBody = JSON.parse(secRes.body);
    assert(Boolean(secBody.data.security.name), "Security name is populated");
    assert(secBody.data.security.assetType === 'EQUITY', "Asset type is 'EQUITY'");
    assert(Boolean(secBody.data.security.sector), "Sector is present");
    assert(secBody.data.summary.totalFundsHolding >= 3, `Held in >= 3 funds (Got ${secBody.data.summary.totalFundsHolding})`);
    assert(secBody.data.summary.totalMarketValueInInr > 0, 'Total cross-holding market value is positive');
    assert(secBody.data.holdingFunds.length >= 3, `Listed >= 3 holding funds (Got ${secBody.data.holdingFunds.length})`);
    assert(secBody.data.holdingFunds[0].marketValueInInr >= secBody.data.holdingFunds[1].marketValueInInr, 'Holding funds sorted by market value DESC');

    // 4.2 Debt Security (GOI Sovereign Bond 2040 - IN0020250042)
    const debtSecRes = await app.inject({
      method: 'GET',
      url: '/api/securities/IN0020250042',
    });
    assert(debtSecRes.statusCode === 200, 'GET /api/securities/IN0020250042 returns HTTP 200');
    const debtSecBody = JSON.parse(debtSecRes.body);
    assert(debtSecBody.data.security.assetType === 'DEBT', "Asset type is 'DEBT'");
    assert(debtSecBody.data.summary.totalFundsHolding >= 1, 'Held across live fund(s)');

    // 4.3 Cash Equivalent Security (TREPS - SYN-TREPS-MKT)
    const cashSecRes = await app.inject({
      method: 'GET',
      url: '/api/securities/SYN-TREPS-MKT',
    });
    assert(cashSecRes.statusCode === 200, 'GET /api/securities/SYN-TREPS-MKT returns HTTP 200');
    const cashSecBody = JSON.parse(cashSecRes.body);
    assert(cashSecBody.data.security.assetType === 'CASH_EQUIVALENT', "Asset type is 'CASH_EQUIVALENT'");
    assert(cashSecBody.data.summary.totalFundsHolding >= 3, 'TREPS is held across funds');

    // 4.4 FoF / Underlying Unit Security (Parag Parikh Liquid Fund - INF879O01068)
    const fofSecRes = await app.inject({
      method: 'GET',
      url: '/api/securities/INF879O01068',
    });
    assert(fofSecRes.statusCode === 200, 'GET /api/securities/INF879O01068 returns HTTP 200');
    const fofSecBody = JSON.parse(fofSecRes.body);
    assert(fofSecBody.data.security.assetType === 'MUTUAL_FUND_UNIT', "Asset type is 'MUTUAL_FUND_UNIT'");
    assert(fofSecBody.data.summary.totalFundsHolding >= 1, 'Held by Parag Parikh Flexi Cap Fund');

    // 4.5 Missing Security ISIN (404 Not Found)
    const missingSecRes = await app.inject({
      method: 'GET',
      url: '/api/securities/INE000000000',
    });
    assert(missingSecRes.statusCode === 404, 'GET /api/securities/INE000000000 returns HTTP 404');
    const missingSecBody = JSON.parse(missingSecRes.body);
    assert(missingSecBody.error.code === 'SECURITY_NOT_FOUND', "Error code is 'SECURITY_NOT_FOUND'");

    // -----------------------------------------------------------------------
    // TEST 5: Batch Sync Logs (GET /api/sync-logs)
    // -----------------------------------------------------------------------
    console.log('\n[5/6] Testing GET /api/sync-logs...');
    const syncLogsRes = await app.inject({
      method: 'GET',
      url: '/api/sync-logs',
    });
    assert(syncLogsRes.statusCode === 200, 'GET /api/sync-logs returns HTTP 200');
    const syncLogsBody = JSON.parse(syncLogsRes.body);
    assert(syncLogsBody.success === true, 'Response contains success: true');
    assert(Array.isArray(syncLogsBody.data), 'Logs data is an array');
    assert(syncLogsBody.total >= 6, `Total sync logs is >= 6 (Got ${syncLogsBody.total})`);
    assert('fundName' in syncLogsBody.data[0], 'Log contains fundName property');
    assert(Boolean(syncLogsBody.data[0].status), "Log has status");
    assert(Boolean(syncLogsBody.data[0].source), "Source is recorded");
    assert(syncLogsBody.data[0].recordsProcessed >= 0, 'Log shows recordsProcessed');

    // Filter sync logs by limit
    const limitLogsRes = await app.inject({
      method: 'GET',
      url: '/api/sync-logs?limit=3',
    });
    const limitLogsBody = JSON.parse(limitLogsRes.body);
    assert(limitLogsBody.data.length === 3, 'Filtered sync logs with limit=3 returned 3 records');

    // -----------------------------------------------------------------------
    // TEST 6: Input Validation & Edge Case Handling
    // -----------------------------------------------------------------------
    console.log('\n[6/6] Testing Input Validation & Error Handling (400 & 404)...');

    // Invalid page parameter
    const badPageRes = await app.inject({
      method: 'GET',
      url: '/api/funds?page=invalid',
    });
    assert(badPageRes.statusCode === 400, "page='invalid' returns HTTP 400 Bad Request");

    // Negative limit parameter
    const badLimitRes = await app.inject({
      method: 'GET',
      url: '/api/funds?limit=-10',
    });
    assert(badLimitRes.statusCode === 400, "limit='-10' returns HTTP 400 Bad Request");

    // Inverted AUM range (min_aum > max_aum)
    const invertedAumRes = await app.inject({
      method: 'GET',
      url: '/api/funds?min_aum=50000&max_aum=10000',
    });
    assert(invertedAumRes.statusCode === 400, "min_aum > max_aum returns HTTP 400 Bad Request");

    // Inverted TER range
    const invertedTerRes = await app.inject({
      method: 'GET',
      url: '/api/funds?min_expense_ratio=1.5&max_expense_ratio=0.5',
    });
    assert(invertedTerRes.statusCode === 400, "min_expense_ratio > max_expense_ratio returns HTTP 400 Bad Request");

    // Disallowed sort column
    const badSortRes = await app.inject({
      method: 'GET',
      url: '/api/funds?sort_by=malicious_column',
    });
    assert(badSortRes.statusCode === 400, "Invalid sort_by column returns HTTP 400 Bad Request");

    // Non-existent route
    const notFoundRes = await app.inject({
      method: 'GET',
      url: '/api/non-existent-endpoint',
    });
    assert(notFoundRes.statusCode === 404, "Non-existent route returns HTTP 404");
    const notFoundBody = JSON.parse(notFoundRes.body);
    assert(notFoundBody.error.code === 'ROUTE_NOT_FOUND', "Error code is 'ROUTE_NOT_FOUND'");

    // CORS Options pre-flight test
    const corsRes = await app.inject({
      method: 'OPTIONS',
      url: '/api/funds',
      headers: {
        origin: 'http://localhost:5173',
        'access-control-request-method': 'GET',
      },
    });
    assert(corsRes.statusCode === 204, 'CORS preflight OPTIONS request returns HTTP 204');
    assert(
      corsRes.headers['access-control-allow-origin'] === 'http://localhost:5173',
      'CORS returns access-control-allow-origin for React frontend'
    );
  } catch (err) {
    console.error('Fatal test execution error:', err);
    failedTests++;
  } finally {
    await app.close();
    await prisma.$disconnect();
  }

  console.log('\n======================================================================');
  console.log(`TEST SUMMARY: Total: ${totalTests} | Passed: ${passedTests} | Failed: ${failedTests}`);
  if (failedTests === 0) {
    console.log('>>> ALL TASK 2 API VERIFICATION TESTS PASSED SUCCESSFULLY! <<<');
  } else {
    console.log('>>> SOME API TESTS FAILED. CHECK LOGS ABOVE. <<<');
  }
  console.log('======================================================================\n');

  if (failedTests > 0) {
    process.exit(1);
  }
}

runApiTests();
