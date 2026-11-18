const path = require('path');
const { PrismaClient } = require(path.resolve(__dirname, '../backend/node_modules/@prisma/client'));
const { buildApp } = require(path.resolve(__dirname, '../backend/src/app.js'));

const prisma = new PrismaClient({
  datasources: { db: { url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker?schema=public' } }
});

async function runAudit() {
  console.log('======================================================================');
  console.log('       TASK 3: COMPLETE PDF COMPLIANCE AUDIT VERIFICATION RUN        ');
  console.log('======================================================================\n');

  const app = await buildApp();
  await app.ready();

  const results = {
    screen1: {},
    screen2: {},
    screen3: {},
    screen4: {},
    navigation: {},
    apis: {},
    dataIntegrity: {}
  };

  try {
    // 1. API Verification: Health
    console.log('--- 1. API & Health Check ---');
    const healthRes = await app.inject({ method: 'GET', url: '/api/health' });
    const health = JSON.parse(healthRes.payload);
    console.log(`GET /api/health -> HTTP ${healthRes.statusCode} | Status: ${health.status} | Target DB: ${health.database?.target}`);
    results.apis.health = healthRes.statusCode === 200 && health.status === 'healthy' && health.database?.target === 'mf_tracker';

    // 2. Screen 1: Mutual Fund Explorer Features
    console.log('\n--- 2. Screen 1: Mutual Fund Explorer ---');
    
    // 2a. Search by fund name
    const s1NameRes = await app.inject({ method: 'GET', url: '/api/funds?search=Parag%20Parikh%20Flexi' });
    const s1Name = JSON.parse(s1NameRes.payload);
    const hasFlexi = s1Name.data?.some(f => f.schemeCode === '122639');
    console.log(`  Search by Name ("Parag Parikh Flexi"): HTTP ${s1NameRes.statusCode} | Found ${s1Name.data?.length} | Has 122639: ${hasFlexi}`);
    results.screen1.searchByName = hasFlexi;

    // 2b. Search by scheme code
    const s1CodeRes = await app.inject({ method: 'GET', url: '/api/funds?search=118989' });
    const s1Code = JSON.parse(s1CodeRes.payload);
    const hasHdfc = s1Code.data?.some(f => f.schemeCode === '118989');
    console.log(`  Search by Scheme Code ("118989"): HTTP ${s1CodeRes.statusCode} | Found ${s1Code.data?.length} | Has 118989: ${hasHdfc}`);
    results.screen1.searchByCode = hasHdfc;

    // 2c. Search by AMC & AMC dropdown
    const amcsRes = await app.inject({ method: 'GET', url: '/api/amcs' });
    const amcs = JSON.parse(amcsRes.payload);
    console.log(`  AMC Dropdown Data (GET /api/amcs): HTTP ${amcsRes.statusCode} | Total AMCs: ${amcs.data?.length}`);
    const s1AmcRes = await app.inject({ method: 'GET', url: '/api/funds?amc=sbi-mf' });
    const s1Amc = JSON.parse(s1AmcRes.payload);
    console.log(`  Filter by AMC ("sbi-mf"): HTTP ${s1AmcRes.statusCode} | Found: ${s1Amc.pagination?.total} schemes`);
    results.screen1.amcFilter = amcs.data?.length === 56 && s1Amc.pagination?.total > 0;

    // 2d. Category tabs
    const catRes = await app.inject({ method: 'GET', url: '/api/categories' });
    const cat = JSON.parse(catRes.payload);
    console.log(`  Category Tabs Data:`, cat.data);
    const s1EqRes = await app.inject({ method: 'GET', url: '/api/funds?category=Equity' });
    const s1Eq = JSON.parse(s1EqRes.payload);
    console.log(`  Filter Category ("Equity"): Found ${s1Eq.pagination?.total} schemes`);
    results.screen1.categoryTabs = s1Eq.pagination?.total > 0 && cat.data?.all >= 14430;

    // 2e. AUM & TER filters
    const s1AumRes = await app.inject({ method: 'GET', url: '/api/funds?min_aum=50000' });
    const s1Aum = JSON.parse(s1AumRes.payload);
    console.log(`  Filter min_aum=50000: Found ${s1Aum.pagination?.total} schemes`);
    const s1TerRes = await app.inject({ method: 'GET', url: '/api/funds?max_expense_ratio=0.70' });
    const s1Ter = JSON.parse(s1TerRes.payload);
    console.log(`  Filter max_expense_ratio=0.70: Found ${s1Ter.pagination?.total} schemes`);
    results.screen1.aumTerFilters = s1Aum.pagination?.total > 0 && s1Ter.pagination?.total > 0;

    // 2f. Sorting by AUM and TER
    const s1SortAum = await app.inject({ method: 'GET', url: '/api/funds?sort_by=aum&sort_order=desc&limit=5' });
    const s1SortAumData = JSON.parse(s1SortAum.payload).data;
    console.log(`  Sort by AUM DESC Top 2: ${s1SortAumData[0]?.schemeName} (₹${s1SortAumData[0]?.aumCrores}) vs ${s1SortAumData[1]?.schemeName} (₹${s1SortAumData[1]?.aumCrores})`);
    const s1SortTer = await app.inject({ method: 'GET', url: '/api/funds?sort_by=expense_ratio&sort_order=asc&limit=5' });
    const s1SortTerData = JSON.parse(s1SortTer.payload).data;
    console.log(`  Sort by TER ASC Top 2: ${s1SortTerData[0]?.schemeName} (${s1SortTerData[0]?.expenseRatio}%) vs ${s1SortTerData[1]?.schemeName} (${s1SortTerData[1]?.expenseRatio}%)`);
    results.screen1.sorting = s1SortAumData[0]?.aumCrores >= s1SortAumData[1]?.aumCrores && s1SortTerData[0]?.expenseRatio <= s1SortTerData[1]?.expenseRatio;

    // 2g. Pagination
    const s1PageRes = await app.inject({ method: 'GET', url: '/api/funds?page=2&limit=25' });
    const s1Page = JSON.parse(s1PageRes.payload);
    console.log(`  Pagination: Page ${s1Page.pagination?.page} | Limit ${s1Page.pagination?.limit} | Total ${s1Page.pagination?.total} | Total Pages ${s1Page.pagination?.totalPages}`);
    results.screen1.pagination = s1Page.pagination?.page === 2 && s1Page.data?.length === 25 && s1Page.pagination?.total >= 14430;

    // 3. Screen 2: Fund Details Features
    console.log('\n--- 3. Screen 2: Fund Details ---');
    const s2Res = await app.inject({ method: 'GET', url: '/api/funds/122639' });
    const s2 = JSON.parse(s2Res.payload);
    const fund = s2.data?.fund;
    const holdings = s2.data?.holdings;
    const alloc = s2.data?.allocationSummary;
    console.log(`  Fund Details: [${fund?.schemeCode}] ${fund?.schemeName}`);
    console.log(`    AUM: ₹${fund?.aumCrores} Cr | Family AUM: ₹${fund?.familyAumCrores} Cr | TER: ${fund?.expenseRatio}% | NAV: ₹${fund?.latestNav}`);
    console.log(`    Manager: ${fund?.fundManager || 'N/A'} | Benchmark: ${fund?.benchmark || 'N/A'} | Exit Load: ${fund?.exitLoad?.slice(0, 40)}...`);
    console.log(`    Total Holdings: ${holdings?.length} records`);
    let weightSum = 0;
    alloc?.forEach(a => weightSum += Number(a.percentageOfNav));
    console.log(`    Allocation Summary Sum: ${weightSum.toFixed(2)}% across ${alloc?.length} asset classes`);
    results.screen2.metadata = Boolean(fund?.aumCrores && fund?.latestNav && fund?.expenseRatio);
    results.screen2.holdings = holdings?.length >= 100;
    results.screen2.weightSum = Math.abs(weightSum - 100) < 0.1;

    // 4. Screen 3: Security Details / Cross-Holdings
    console.log('\n--- 4. Screen 3: Security Cross-Holdings ---');
    const s3Res = await app.inject({ method: 'GET', url: '/api/securities/INE040A01034' });
    const s3 = JSON.parse(s3Res.payload);
    const sec = s3.data?.security;
    const holdingFunds = s3.data?.holdingFunds;
    console.log(`  Security Details: ${sec?.name} | ISIN: ${sec?.isin} | Ticker: ${sec?.ticker} | Sector: ${sec?.sector} | Cap: ${sec?.marketCapCategory}`);
    console.log(`    Total Holding Funds: ${holdingFunds?.length} | Combined Value: ₹${s3.data?.totalMarketValueCrores} Cr`);
    const sortedDesc = holdingFunds?.length > 1 ? Number(holdingFunds[0].marketValueInInr) >= Number(holdingFunds[1].marketValueInInr) : true;
    console.log(`    Reverse Holdings Sorted Descending: ${sortedDesc}`);
    results.screen3.metadata = Boolean(sec?.name && sec?.isin);
    results.screen3.crossHoldings = holdingFunds?.length > 100;
    results.screen3.sortedDesc = sortedDesc;

    // 5. Screen 4: Monthly Sync Logs
    console.log('\n--- 5. Screen 4: Monthly Sync Logs ---');
    const s4LogsRes = await app.inject({ method: 'GET', url: '/api/sync-logs?limit=10' });
    const s4Logs = JSON.parse(s4LogsRes.payload);
    console.log(`  Sync Logs List: Total ${s4Logs.total} logs | Returned ${s4Logs.data?.length}`);
    const s4SumRes = await app.inject({ method: 'GET', url: '/api/sync-logs/summary' });
    const s4Sum = JSON.parse(s4SumRes.payload);
    console.log(`  Sync Summary:`, {
      reportingMonth: s4Sum.data?.portfolioReportingMonthFormatted,
      totalFundsProcessed: s4Sum.data?.totalFundsProcessed,
      successfullyUpdated: s4Sum.data?.successfullyUpdatedFunds,
      failedFunds: s4Sum.data?.failedFundsCount,
      status: s4Sum.data?.overallStatus
    });
    const s4RetryRes = await app.inject({ method: 'POST', url: '/api/sync-logs/retry' });
    const s4Retry = JSON.parse(s4RetryRes.payload);
    console.log(`  Retry API (POST /api/sync-logs/retry): HTTP ${s4RetryRes.statusCode} | Status: ${s4Retry.data?.status}`);
    results.screen4.logs = s4Logs.total > 0;
    results.screen4.summary = Boolean(s4Sum.data?.portfolioReportingMonth);
    results.screen4.retry = s4RetryRes.statusCode === 200;

    // 6. Navigation & Cross-Linking Integrity
    console.log('\n--- 6. Navigation & Cross-Linking Integrity ---');
    const fofRes = await app.inject({ method: 'GET', url: '/api/funds/INF879O01068' });
    const fof = JSON.parse(fofRes.payload);
    console.log(`  FoF Underlying Fund Lookup (/api/funds/INF879O01068): HTTP ${fofRes.statusCode} | Found: [${fof.data?.fund?.schemeCode}] ${fof.data?.fund?.schemeName}`);
    results.navigation.fofLookup = fofRes.statusCode === 200 && fof.data?.fund?.schemeName?.includes('Parag Parikh Liquid');

    const topHoldingFund = holdingFunds[0];
    const topFundRes = await app.inject({ method: 'GET', url: `/api/funds/${topHoldingFund.schemeCode}` });
    console.log(`  Security holding fund drilldown (/api/funds/${topHoldingFund.schemeCode}): HTTP ${topFundRes.statusCode}`);
    results.navigation.reverseFundLookup = topFundRes.statusCode === 200;

    // 7. Authentic vs Demo Data Audit
    console.log('\n--- 7. Authentic vs Demo Data Audit ---');
    const demoFunds = await prisma.mutualFund.count({
      where: {
        OR: [
          { schemeName: { contains: 'DEMO' } },
          { schemeName: { contains: 'MOCK' } },
          { schemeName: { contains: 'SEED' } }
        ]
      }
    });
    const demoSec = await prisma.security.count({
      where: {
        OR: [
          { name: { contains: 'DEMO' } },
          { isin: { startsWith: 'MOCK' } }
        ]
      }
    });
    console.log(`  Demo / Mock Funds in DB: ${demoFunds}`);
    console.log(`  Demo / Mock Securities in DB: ${demoSec}`);
    results.dataIntegrity.noDemoData = demoFunds === 0 && demoSec === 0;

    console.log('\n======================================================================');
    console.log('AUDIT RESULTS OBJECT:');
    console.log(JSON.stringify(results, null, 2));
    console.log('======================================================================');

  } catch (err) {
    console.error('Audit error:', err);
  } finally {
    await prisma.$disconnect();
    await app.close();
  }
}

runAudit();
