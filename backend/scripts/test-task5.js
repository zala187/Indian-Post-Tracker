// TASK 5: Full Website Screens & API Integration Test Suite
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, '../.env') });

import { buildApp } from '../src/app.js';
import prisma from '../src/prisma.js';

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

async function runTask5Tests() {
  console.log('======================================================================');
  console.log('   TASK 5: SCREENS & API INTEGRATION - VERIFICATION TEST SUITE       ');
  console.log('======================================================================\n');

  const app = await buildApp({ logger: false });

  try {
    // -----------------------------------------------------------------------
    // PART 1: Verify the Two Confirmed Asset-Type Corrections
    // -----------------------------------------------------------------------
    console.log('[1/5] Verifying Devyani and Bata India Asset-Type Corrections...');
    const [devyaniSec, bataSec] = await Promise.all([
      prisma.security.findUnique({ where: { id: 350 } }),
      prisma.security.findUnique({ where: { id: 367 } })
    ]);

    assert(devyaniSec !== null, 'Devyani International record found in DB (ID: 350)');
    assert(devyaniSec.isin === 'INE872J01023', 'Devyani ISIN is INE872J01023');
    assert(devyaniSec.assetType === 'EQUITY', `Devyani assetType is corrected to EQUITY (Got: ${devyaniSec.assetType})`);

    assert(bataSec !== null, 'Bata India record found in DB (ID: 367)');
    assert(bataSec.isin === 'INE176A01028', 'Bata India ISIN is INE176A01028');
    assert(bataSec.assetType === 'EQUITY', `Bata India assetType is corrected to EQUITY (Got: ${bataSec.assetType})`);

    // Verify Nippon Growth (Fund 8) holdings composition
    const nipponHoldings = await prisma.fundHolding.findMany({
      where: { mutualFundId: 8 },
      include: { security: true }
    });
    assert(nipponHoldings.length === 104, `Nippon Growth has exactly 104 holdings (Got: ${nipponHoldings.length})`);
    const equitiesInNippon = nipponHoldings.filter(h => h.security.assetType === 'EQUITY');
    const cashInNippon = nipponHoldings.filter(h => h.security.assetType === 'CASH_EQUIVALENT');
    const fofInNippon = nipponHoldings.filter(h => h.security.assetType === 'MUTUAL_FUND_UNIT');

    assert(equitiesInNippon.length === 100, `Nippon Growth has exactly 100 listed EQUITY holdings (Got: ${equitiesInNippon.length})`);
    assert(cashInNippon.length === 4, `Nippon Growth has exactly 4 CASH_EQUIVALENT holdings (Got: ${cashInNippon.length})`);
    assert(fofInNippon.length === 0, `Nippon Growth has 0 MUTUAL_FUND_UNIT holdings (Got: ${fofInNippon.length})`);

    // -----------------------------------------------------------------------
    // PART 2: Screen 1 — Mutual Fund Explorer API (GET /api/funds)
    // -----------------------------------------------------------------------
    console.log('\n[2/5] Testing Screen 1 (Mutual Fund Explorer API)...');
    
    // 2.1 Total schemes count
    const allFundsRes = await app.inject({ method: 'GET', url: '/api/funds?limit=1' });
    const allFundsBody = JSON.parse(allFundsRes.body);
    assert(allFundsRes.statusCode === 200, 'GET /api/funds returns HTTP 200');
    assert(allFundsBody.pagination.total === 14430, `Total master schemes equals 14,430 (Got: ${allFundsBody.pagination.total})`);

    // 2.2 Search by fund name, AMC, scheme code
    const searchNameRes = await app.inject({ method: 'GET', url: '/api/funds?search=Growth%20Mid%20Cap' });
    const searchNameBody = JSON.parse(searchNameRes.body);
    assert(searchNameBody.data.some(f => f.schemeCode === '118668'), 'Search by name returns Nippon India Growth Mid Cap Fund (118668)');

    const searchAmcRes = await app.inject({ method: 'GET', url: '/api/funds?amc=nippon-mf&limit=10' });
    const searchAmcBody = JSON.parse(searchAmcRes.body);
    assert(searchAmcBody.data.every(f => f.amc.code === 'nippon-mf'), 'Filter by AMC nippon-mf returns only Nippon AMC funds');

    const searchCodeRes = await app.inject({ method: 'GET', url: '/api/funds?search=122639' });
    const searchCodeBody = JSON.parse(searchCodeRes.body);
    assert(searchCodeBody.data.length === 1 && searchCodeBody.data[0].schemeCode === '122639', 'Search by AMFI code 122639 returns Parag Parikh Flexi Cap');

    // 2.3 Category filters: Equity, Debt, Hybrid, FoF
    const catEquity = await app.inject({ method: 'GET', url: '/api/funds?category=Equity&limit=5' });
    assert(JSON.parse(catEquity.body).data.every(f => f.category.includes('Equity')), 'Category Equity filter returns only Equity funds');

    const catDebt = await app.inject({ method: 'GET', url: '/api/funds?category=Debt&limit=5' });
    assert(JSON.parse(catDebt.body).data.every(f => f.category.includes('Debt')), 'Category Debt filter returns only Debt funds');

    const catHybrid = await app.inject({ method: 'GET', url: '/api/funds?category=Hybrid&limit=5' });
    assert(JSON.parse(catHybrid.body).data.every(f => f.category.includes('Hybrid')), 'Category Hybrid filter returns only Hybrid funds');

    const catFoF = await app.inject({ method: 'GET', url: '/api/funds?category=fof&limit=5' });
    assert(JSON.parse(catFoF.body).data.every(f => f.isFoF || f.category.includes('FoF') || f.category.includes('Fund of Funds')), 'Category FoF filter returns only FoF funds');

    // 2.4 AUM and TER filters & sorting
    const filterAum = await app.inject({ method: 'GET', url: '/api/funds?min_aum=10000&max_aum=50000' });
    const filterAumBody = JSON.parse(filterAum.body);
    assert(filterAumBody.data.every(f => f.aumCrores >= 10000 && f.aumCrores <= 50000), 'AUM range filter (10,000 to 50,000 Cr) verified');

    const sortTerDesc = await app.inject({ method: 'GET', url: '/api/funds?sort_by=expense_ratio&sort_order=desc&limit=5' });
    const sortTerBody = JSON.parse(sortTerDesc.body);
    const terValues = sortTerBody.data.map(f => f.expenseRatio).filter(v => v !== null);
    assert(terValues[0] >= terValues[1], 'Sorting by Expense Ratio DESC verified');

    // 2.5 Verification indicator and NULL financial data integrity
    const unverifiedFunds = await app.inject({ method: 'GET', url: '/api/funds?portfolio_status=PORTFOLIO_UNAVAILABLE&limit=5' });
    const unverifiedBody = JSON.parse(unverifiedFunds.body);
    assert(unverifiedBody.data.length > 0, 'Found funds with PORTFOLIO_UNAVAILABLE');
    assert(unverifiedBody.data.every(f => f.portfolioStatus === 'PORTFOLIO_UNAVAILABLE'), 'Unverified funds correctly carry PORTFOLIO_UNAVAILABLE');
    assert(unverifiedBody.data.every(f => f.isDemoData === false), 'No unverified fund contains demo or fabricated data');

    // -----------------------------------------------------------------------
    // PART 3: Screen 2 — Mutual Fund Portfolio / Fund Details (GET /api/funds/:id)
    // -----------------------------------------------------------------------
    console.log('\n[3/5] Testing Screen 2 (Fund Details & Portfolio Holdings)...');
    
    // 3.1 Inspect Nippon Growth Fund 118668
    const nipponRes = await app.inject({ method: 'GET', url: '/api/funds/118668' });
    assert(nipponRes.statusCode === 200, 'GET /api/funds/118668 returns HTTP 200');
    const nipponBody = JSON.parse(nipponRes.body).data;
    assert(nipponBody.fund.schemeCode === '118668', 'Scheme code is 118668');
    assert(nipponBody.fund.amc.code === 'nippon-mf', 'AMC code is nippon-mf');
    assert(nipponBody.fund.aumCrores === 50176.0139, `AUM is exactly 50,176.0139 Cr (Got: ${nipponBody.fund.aumCrores})`);
    assert(nipponBody.fund.portfolioStatus === 'PORTFOLIO_VERIFIED', 'Portfolio status is PORTFOLIO_VERIFIED');
    assert(nipponBody.holdings.length === 104, `Returns all 104 holdings (Got: ${nipponBody.holdings.length})`);
    
    // Verify Devyani in Nippon Growth holdings response
    const devyaniHolding = nipponBody.holdings.find(h => h.isin === 'INE872J01023');
    assert(devyaniHolding !== undefined, 'Devyani International present in Nippon Growth holdings');
    assert(devyaniHolding.assetType === 'EQUITY', `Devyani holding assetType is EQUITY (Got: ${devyaniHolding.assetType})`);
    assert(devyaniHolding.percentageOfNav === 0.46, 'Devyani holding weight is 0.46%');

    // Verify Bata India in Nippon Growth holdings response
    const bataHolding = nipponBody.holdings.find(h => h.isin === 'INE176A01028');
    assert(bataHolding !== undefined, 'Bata India present in Nippon Growth holdings');
    assert(bataHolding.assetType === 'EQUITY', `Bata India holding assetType is EQUITY (Got: ${bataHolding.assetType})`);
    assert(bataHolding.percentageOfNav === 0.23, 'Bata India holding weight is 0.23%');

    // 3.2 Inspect an unverified fund
    const unverifiedFund = await prisma.mutualFund.findFirst({
      where: { portfolioStatus: 'PORTFOLIO_UNAVAILABLE' }
    });
    const unverifiedDetailRes = await app.inject({ method: 'GET', url: `/api/funds/${unverifiedFund.schemeCode}` });
    assert(unverifiedDetailRes.statusCode === 200, `GET /api/funds/${unverifiedFund.schemeCode} returns HTTP 200`);
    const unverifiedDetailBody = JSON.parse(unverifiedDetailRes.body).data;
    assert(unverifiedDetailBody.holdings.length === 0, 'Unverified fund correctly has 0 holdings');
    assert(unverifiedDetailBody.fund.portfolioStatus === 'PORTFOLIO_UNAVAILABLE', 'Portfolio status is PORTFOLIO_UNAVAILABLE');

    // -----------------------------------------------------------------------
    // PART 4: Screen 3 — Stock Cross-Holding Explorer API (GET /api/securities)
    // -----------------------------------------------------------------------
    console.log('\n[4/5] Testing Screen 3 (Stock Cross-Holding Explorer API)...');
    
    // 4.1 Search by stock name and ISIN
    const searchDevyani = await app.inject({ method: 'GET', url: '/api/securities?search=Devyani' });
    const searchDevyaniBody = JSON.parse(searchDevyani.body);
    assert(searchDevyaniBody.data.some(s => s.isin === 'INE872J01023'), 'Search by stock name "Devyani" finds INE872J01023');
    assert(searchDevyaniBody.data.find(s => s.isin === 'INE872J01023').assetType === 'EQUITY', 'Devyani is classified as EQUITY');

    const searchBata = await app.inject({ method: 'GET', url: '/api/securities?search=INE176A01028' });
    const searchBataBody = JSON.parse(searchBata.body);
    assert(searchBataBody.data.length === 1 && searchBataBody.data[0].isin === 'INE176A01028', 'Search by ISIN "INE176A01028" finds Bata India');
    assert(searchBataBody.data[0].assetType === 'EQUITY', 'Bata India is classified as EQUITY');

    // 4.2 Cross-Holding Details for HDFC Bank (INE040A01034)
    const hdfcBankRes = await app.inject({ method: 'GET', url: '/api/securities/INE040A01034' });
    assert(hdfcBankRes.statusCode === 200, 'GET /api/securities/INE040A01034 returns HTTP 200');
    const hdfcBankBody = JSON.parse(hdfcBankRes.body).data;
    assert(
      hdfcBankBody.security.name === 'HDFC Bank Limited' || hdfcBankBody.security.name.toLowerCase().includes('hdfc bank'),
      'Security name is HDFC Bank Limited'
    );
    assert(hdfcBankBody.security.assetType === 'EQUITY', 'Security asset type is EQUITY');
    assert(hdfcBankBody.summary.totalFundsHolding >= 30, `Held across >= 30 mutual funds (Got: ${hdfcBankBody.summary.totalFundsHolding})`);
    assert(hdfcBankBody.summary.totalMarketValueCrores > 0, `Total cross-fund market value is positive (Got: ₹${hdfcBankBody.summary.totalMarketValueCrores} Cr)`);
    assert(hdfcBankBody.holdingFunds.length === hdfcBankBody.summary.totalFundsHolding, 'Holding funds array matches summary count');

    // 4.3 Verify internal cash/repo identifier is marked CASH_EQUIVALENT
    const synRepoRes = await app.inject({ method: 'GET', url: '/api/securities/SYN-RBI-REV-REPO' });
    assert(synRepoRes.statusCode === 200, 'GET /api/securities/SYN-RBI-REV-REPO returns HTTP 200');
    const synRepoBody = JSON.parse(synRepoRes.body).data;
    assert(synRepoBody.security.assetType === 'CASH_EQUIVALENT', 'SYN-RBI-REV-REPO is CASH_EQUIVALENT, not exchange-listed equity');
    assert(synRepoBody.security.isin.startsWith('SYN-'), 'SYN- prefix verified');

    // -----------------------------------------------------------------------
    // PART 5: Screen 4 — Monthly Sync Status & Retry APIs
    // -----------------------------------------------------------------------
    console.log('\n[5/5] Testing Screen 4 (Monthly Sync Status & Retry APIs)...');

    // 5.1 GET /api/sync-logs/summary
    const summaryRes = await app.inject({ method: 'GET', url: '/api/sync-logs/summary' });
    assert(summaryRes.statusCode === 200, 'GET /api/sync-logs/summary returns HTTP 200');
    const summaryBody = JSON.parse(summaryRes.body).data;
    assert(summaryBody.portfolioReportingMonth === '2026-09-30', 'Reporting month is 2026-09-30');
    assert(summaryBody.totalFundsProcessed >= 60, `Total funds processed is at least 60 (Got: ${summaryBody.totalFundsProcessed})`);
    assert(summaryBody.successfullyUpdatedFunds >= 60, `Successfully updated funds is at least 60 (Got: ${summaryBody.successfullyUpdatedFunds})`);
    assert(summaryBody.failedFundsCount === 7, `Failed funds count equals 7 (Got: ${summaryBody.failedFundsCount})`);
    assert(summaryBody.totalHoldingsProcessed >= 4188, `Total holdings processed is at least 4,188 (Got: ${summaryBody.totalHoldingsProcessed})`);
    assert(summaryBody.overallStatus === 'COMPLETED_WITH_EXCLUSIONS', 'Overall status is COMPLETED_WITH_EXCLUSIONS');
    assert(summaryBody.failedCandidates.length === 7, `Contains all 7 blocked candidates documentation (Got: ${summaryBody.failedCandidates.length})`);

    // 5.2 POST /api/sync-logs/retry
    const retryRes = await app.inject({ method: 'POST', url: '/api/sync-logs/retry' });
    assert(retryRes.statusCode === 200, 'POST /api/sync-logs/retry returns HTTP 200');
    const retryBody = JSON.parse(retryRes.body).data;
    assert(retryBody.success === true, 'Retry returns success: true');
    assert(retryBody.status === 'RETRY_COMPLETED_WITH_EXCLUSIONS', 'Status is RETRY_COMPLETED_WITH_EXCLUSIONS');
    assert(retryBody.totalCandidatesEvaluated === 10, 'Total candidates evaluated is 10');
    assert(retryBody.eligibleRetriedCount === 3, 'Eligible retried count is 3');
    assert(retryBody.ineligibleBlockedCount === 7, 'Ineligible blocked count is 7');
    assert(Array.isArray(retryBody.retriedFunds) && retryBody.retriedFunds.length === 3, 'Returns 3 retried funds');
    assert(Array.isArray(retryBody.blockedCandidates) && retryBody.blockedCandidates.length === 7, 'Returns 7 blocked candidates');
    assert(typeof retryBody.message === 'string' && retryBody.message.includes('Retry execution completed'), 'Informative audit message returned');

    // 5.3 GET /api/sync-logs
    const syncLogsRes = await app.inject({ method: 'GET', url: '/api/sync-logs?limit=10' });
    assert(syncLogsRes.statusCode === 200, 'GET /api/sync-logs returns HTTP 200');
    const syncLogsBody = JSON.parse(syncLogsRes.body);
    assert(Array.isArray(syncLogsBody.data) && syncLogsBody.data.length > 0, 'Sync logs list returned');
    assert(syncLogsBody.data[0].portfolioMonth !== undefined, 'Log contains portfolioMonth');
    assert(syncLogsBody.data[0].status !== undefined, 'Log contains status');

  } catch (err) {
    console.error('Fatal test error:', err);
    failedTests++;
  } finally {
    await prisma.$disconnect();
    console.log('\n======================================================================');
    console.log(`TEST SUMMARY: Total: ${totalTests} | Passed: ${passedTests} | Failed: ${failedTests}`);
    console.log(`PASS RATE: ${((passedTests / totalTests) * 100).toFixed(1)}%`);
    console.log('======================================================================\n');
  }
}

runTask5Tests();
