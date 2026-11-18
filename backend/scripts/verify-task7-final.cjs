const path = require('path');
const fs = require('fs');
const http = require('http');
require('dotenv').config({ path: path.join(__dirname, '../.env') });
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

function fetchJson(url) {
  return new Promise((resolve, reject) => {
    http.get(url, (res) => {
      let data = '';
      res.on('data', (chunk) => { data += chunk; });
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, body: JSON.parse(data) });
        } catch (e) {
          resolve({ status: res.statusCode, raw: data });
        }
      });
    }).on('error', reject);
  });
}

async function verifyAll() {
  console.log('='.repeat(70));
  console.log('TASK 7 FINAL VERIFICATION: OFFICIAL AMFI SCHEME MASTER & PORTFOLIO INTEGRITY');
  console.log('='.repeat(70));

  let passed = true;

  // 1. Feed File Check
  const feedPath = path.join(__dirname, '../data/verified-disclosures/NAVAll.txt');
  const feedExists = fs.existsSync(feedPath);
  const feedStat = feedExists ? fs.statSync(feedPath) : null;
  console.log(`\n[1] AMFI Master Feed File:`);
  console.log(`  - Path: ${feedPath}`);
  console.log(`  - Exists: ${feedExists}`);
  console.log(`  - File Size: ${feedStat ? feedStat.size.toLocaleString() + ' bytes' : 'N/A'}`);
  if (!feedExists || feedStat.size < 1000000) {
    console.error('FAIL: Feed file missing or unexpectedly small');
    passed = false;
  }

  // 2. Database Counts
  console.log(`\n[2] Database Master Counts (mf_tracker_v2):`);
  const totalFunds = await prisma.mutualFund.count();
  const totalAmcs = await prisma.amc.count();
  const totalHoldings = await prisma.fundHolding.count();
  const totalSecurities = await prisma.security.count();
  const amfiVerifiedCount = await prisma.mutualFund.count({ where: { amfiStatus: 'AMFI_MASTER_VERIFIED' } });
  const portfolioVerifiedCount = await prisma.mutualFund.count({ where: { portfolioStatus: 'PORTFOLIO_VERIFIED' } });
  const portfolioUnavailableCount = await prisma.mutualFund.count({ where: { portfolioStatus: 'PORTFOLIO_UNAVAILABLE' } });

  console.log(`  - Total Mutual Funds: ${totalFunds} (Expected: 14,430)`);
  console.log(`  - AMFI Master Verified: ${amfiVerifiedCount} (Expected: 14,430)`);
  console.log(`  - Portfolio Verified: ${portfolioVerifiedCount} (Expected: 5)`);
  console.log(`  - Portfolio Unavailable: ${portfolioUnavailableCount} (Expected: 14,425)`);
  console.log(`  - Total AMCs: ${totalAmcs} (Expected: 56)`);
  console.log(`  - Total Fund Holdings: ${totalHoldings} (Expected: 392)`);
  console.log(`  - Total Securities: ${totalSecurities} (Expected: 283)`);

  if (totalFunds !== 14430 || amfiVerifiedCount !== 14430 || portfolioVerifiedCount !== 5 || portfolioUnavailableCount !== 14425 || totalHoldings !== 392) {
    console.error('FAIL: Database count mismatch');
    passed = false;
  }

  // 3. Scheme Code Uniqueness Check
  const duplicates = await prisma.$queryRaw`
    SELECT "scheme_code", COUNT(*) as cnt
    FROM "mutual_funds"
    GROUP BY "scheme_code"
    HAVING COUNT(*) > 1;
  `;
  console.log(`\n[3] Scheme Code Uniqueness Check:`);
  console.log(`  - Duplicate scheme codes found: ${duplicates.length}`);
  if (duplicates.length > 0) {
    console.error('FAIL: Found duplicate scheme codes in mutual_funds:', duplicates);
    passed = false;
  }

  // 4. Five Verified Live Schemes Check
  console.log(`\n[4] Five Verified Live Portfolio Schemes Integrity:`);
  const liveSchemes = [
    { code: '122639', name: 'Parag Parikh Flexi Cap Fund', expHoldings: 102, expIsin: 'INF879O01027' },
    { code: '119018', name: 'HDFC Large Cap Fund', expHoldings: 49, expIsin: 'INF179K01YV8' },
    { code: '118989', name: 'HDFC Mid Cap Fund', expHoldings: 81, expIsin: 'INF179K01XQ0' },
    { code: '119598', name: 'SBI Large Cap Fund', expHoldings: 59, expIsin: 'INF200K01QX4' },
    { code: '118668', name: 'Nippon India Growth Mid Cap Fund', expHoldings: 101, expIsin: 'INF204K01E54' },
  ];

  for (const s of liveSchemes) {
    const fund = await prisma.mutualFund.findUnique({
      where: { schemeCode: s.code },
      include: { _count: { select: { holdings: true } }, amc: true },
    });
    if (!fund) {
      console.error(`FAIL: Scheme ${s.code} missing from database!`);
      passed = false;
      continue;
    }
    const hCount = fund._count.holdings;
    const nameMatch = fund.schemeName === s.name;
    const isinMatch = fund.isin === s.expIsin;
    const match = hCount === s.expHoldings && fund.portfolioStatus === 'PORTFOLIO_VERIFIED' && nameMatch && isinMatch;
    console.log(`  - [${s.code}] ${fund.schemeName}: ${hCount}/${s.expHoldings} holdings | ISIN: ${fund.isin} (Exp: ${s.expIsin}) | ${fund.portfolioStatus} | Status: ${match ? 'OK' : 'MISMATCH'}`);
    if (!match) {
      if (!nameMatch) console.error(`    -> Name mismatch: DB has "${fund.schemeName}", expected "${s.name}"`);
      if (!isinMatch) console.error(`    -> ISIN mismatch: DB has "${fund.isin}", expected "${s.expIsin}"`);
      passed = false;
    }
  }

  // 5. Check Scheme 151892 (NO_SOURCE / PORTFOLIO_UNAVAILABLE)
  console.log(`\n[5] Scheme 151892 Identity & Status:`);
  const fund151892 = await prisma.mutualFund.findUnique({
    where: { schemeCode: '151892' },
    include: { _count: { select: { holdings: true } } },
  });
  if (fund151892) {
    console.log(`  - [151892] ${fund151892.schemeName}`);
    console.log(`  - Holdings Count: ${fund151892._count.holdings} (Expected: 0)`);
    console.log(`  - Portfolio Status: ${fund151892.portfolioStatus} (Expected: PORTFOLIO_UNAVAILABLE)`);
    console.log(`  - AMFI Status: ${fund151892.amfiStatus} (Expected: AMFI_MASTER_VERIFIED)`);
    if (fund151892._count.holdings !== 0 || fund151892.portfolioStatus !== 'PORTFOLIO_UNAVAILABLE') {
      console.error('FAIL: Scheme 151892 should have 0 holdings and PORTFOLIO_UNAVAILABLE');
      passed = false;
    }
  } else {
    console.error('FAIL: Scheme 151892 missing from database');
    passed = false;
  }

  // 6. Fastify API HTTP Verification
  console.log(`\n[6] Backend Fastify API HTTP Endpoints Verification:`);
  try {
    const health = await fetchJson('http://127.0.0.1:5001/api/health');
    console.log(`  - GET /api/health: HTTP ${health.status} | status: ${health.body?.status}`);
    if (health.status !== 200) passed = false;

    const categories = await fetchJson('http://127.0.0.1:5001/api/categories');
    console.log(`  - GET /api/categories: HTTP ${categories.status} | counts:`, categories.body?.data);
    if (categories.status !== 200 || categories.body?.data?.all !== 14430) passed = false;

    const amcs = await fetchJson('http://127.0.0.1:5001/api/amcs');
    console.log(`  - GET /api/amcs: HTTP ${amcs.status} | count: ${amcs.body?.data?.length}`);
    if (amcs.status !== 200 || amcs.body?.data?.length !== 56) passed = false;

    const fundsAll = await fetchJson('http://127.0.0.1:5001/api/funds?limit=5');
    console.log(`  - GET /api/funds?limit=5: HTTP ${fundsAll.status} | total: ${fundsAll.body?.pagination?.total} | top fund AUM: ₹${fundsAll.body?.data?.[0]?.aumCrores} Cr`);
    if (fundsAll.status !== 200 || fundsAll.body?.pagination?.total !== 14430) passed = false;

    const verifiedFunds = await fetchJson('http://127.0.0.1:5001/api/funds?portfolio_status=PORTFOLIO_VERIFIED');
    console.log(`  - GET /api/funds?portfolio_status=PORTFOLIO_VERIFIED: HTTP ${verifiedFunds.status} | total: ${verifiedFunds.body?.pagination?.total}`);
    if (verifiedFunds.status !== 200 || verifiedFunds.body?.pagination?.total !== 5) passed = false;

    const hdfcMid = await fetchJson('http://127.0.0.1:5001/api/funds/118989');
    console.log(`  - GET /api/funds/118989: HTTP ${hdfcMid.status} | name: ${hdfcMid.body?.data?.fund?.schemeName} | holdings: ${hdfcMid.body?.data?.holdings?.length}`);
    if (hdfcMid.status !== 200 || hdfcMid.body?.data?.holdings?.length !== 81) passed = false;

    const hdfcLarge = await fetchJson('http://127.0.0.1:5001/api/funds/119018');
    console.log(`  - GET /api/funds/119018: HTTP ${hdfcLarge.status} | name: ${hdfcLarge.body?.data?.fund?.schemeName} | holdings: ${hdfcLarge.body?.data?.holdings?.length}`);
    if (hdfcLarge.status !== 200 || hdfcLarge.body?.data?.holdings?.length !== 49) passed = false;

    // Search by all 5 official ISINs via API
    const isinsToVerify = [
      { isin: 'INF879O01027', expectedCode: '122639' },
      { isin: 'INF204K01E54', expectedCode: '118668' },
      { isin: 'INF179K01XQ0', expectedCode: '118989' },
      { isin: 'INF200K01QX4', expectedCode: '119598' },
      { isin: 'INF179K01YV8', expectedCode: '119018' },
    ];

    for (const item of isinsToVerify) {
      const isinRes = await fetchJson(`http://127.0.0.1:5001/api/funds?search=${item.isin}`);
      const found = isinRes.body?.data?.some((f) => f.schemeCode === item.expectedCode && f.isin === item.isin);
      console.log(`  - GET /api/funds?search=${item.isin}: HTTP ${isinRes.status} | Found Scheme ${item.expectedCode}: ${found ? 'PASS' : 'FAIL'}`);
      if (isinRes.status !== 200 || !found) passed = false;
    }

  } catch (err) {
    console.error('FAIL: HTTP API verification error:', err.message);
    passed = false;
  }

  // 7. Sync Logs Check
  console.log(`\n[7] Batch Sync Logs Verification:`);
  const amfiLog = await prisma.batchSyncLog.findFirst({
    where: { syncType: 'AMFI_MASTER_SYNC' },
    orderBy: { id: 'desc' },
  });
  console.log(`  - Latest AMFI Master Sync Log ID: ${amfiLog?.id} | SyncType: ${amfiLog?.syncType} | Status: ${amfiLog?.status} | Records: ${amfiLog?.recordsProcessed}`);
  if (!amfiLog || amfiLog.status !== 'SUCCESS') {
    console.error('FAIL: Latest sync log is not successful AMFI_MASTER_SYNC');
    passed = false;
  }

  console.log('\n' + '='.repeat(70));
  if (passed) {
    console.log('>>> ALL VERIFICATION CHECKS PASSED PERFECTLY (100%) <<<');
  } else {
    console.error('>>> SOME VERIFICATION CHECKS FAILED <<<');
  }
  console.log('='.repeat(70));
  return passed;
}

verifyAll()
  .then((passed) => {
    process.exit(passed ? 0 : 1);
  })
  .catch((err) => {
    console.error('Fatal error during verification:', err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
