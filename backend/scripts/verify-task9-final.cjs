// Task 9 Comprehensive Final Verification
// Tests database integrity, 10 verified live schemes, holding counts, and Fastify API endpoints
const path = require('path');
const http = require('http');
const { PrismaClient } = require('../node_modules/@prisma/client');

const prisma = new PrismaClient({
  datasources: { db: { url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker_v2?schema=public' } }
});

function fetchJson(url) {
  return new Promise((resolve, reject) => {
    http.get(url, (res) => {
      let data = '';
      res.on('data', chunk => { data += chunk; });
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
  console.log('='.repeat(75));
  console.log('TASK 9 FINAL COMPREHENSIVE VERIFICATION');
  console.log('='.repeat(75));

  let passed = true;

  // 1. Database Master Counts
  console.log('\n[1] Database Master Counts (mf_tracker_v2):');
  const totalFunds = await prisma.mutualFund.count();
  const totalAmcs = await prisma.amc.count();
  const totalHoldings = await prisma.fundHolding.count();
  const totalSecurities = await prisma.security.count();
  const verifiedLiveCount = await prisma.mutualFund.count({ where: { portfolioStatus: 'PORTFOLIO_VERIFIED' } });
  const unavailableCount = await prisma.mutualFund.count({ where: { portfolioStatus: 'PORTFOLIO_UNAVAILABLE' } });

  console.log(`  - Total Mutual Funds: ${totalFunds} (Expected: 14,430)`);
  console.log(`  - Portfolio Verified: ${verifiedLiveCount} (Expected: 10)`);
  console.log(`  - Portfolio Unavailable: ${unavailableCount} (Expected: 14,420)`);
  console.log(`  - Total AMCs: ${totalAmcs} (Expected: 56)`);
  console.log(`  - Total Fund Holdings: ${totalHoldings} (Expected: 687)`);
  console.log(`  - Total Securities: ${totalSecurities} (Expected: 426)`);

  if (totalFunds !== 14430 || verifiedLiveCount !== 10 || totalHoldings !== 687) {
    console.error('FAIL: Master counts mismatch!');
    passed = false;
  }

  // 2. Ten Verified Live Schemes Verification
  console.log('\n[2] All 10 Verified Live Portfolio Schemes Integrity:');
  const allTenCodes = [
    // Original 5
    '122639', '118668', '118989', '119598', '119018',
    // Newly Ingested 5
    '143269', '147481', '148958', '119727', '119721'
  ];

  const expectedTen = {
    '122639': { name: 'Parag Parikh Flexi Cap Fund', isin: 'INF879O01027', holdings: 102 },
    '118668': { name: 'Nippon India Growth Mid Cap Fund', isin: 'INF204K01E54', holdings: 101 },
    '118989': { name: 'HDFC Mid Cap Fund', isin: 'INF179K01XQ0', holdings: 81 },
    '119598': { name: 'SBI Large Cap Fund', isin: 'INF200K01QX4', holdings: 59 },
    '119018': { name: 'HDFC Large Cap Fund', isin: 'INF179K01YV8', holdings: 49 },
    '143269': { name: 'Parag Parikh Liquid Fund', isin: 'INF879O01068', holdings: 44 },
    '147481': { name: 'Parag Parikh ELSS Tax Saver Fund', isin: 'INF879O01100', holdings: 50 },
    '148958': { name: 'Parag Parikh Conservative Hybrid Fund', isin: 'INF879O01175', holdings: 80 },
    '119727': { name: 'SBI FOCUSED FUND', isin: 'INF200K01RJ1', holdings: 31 },
    '119721': { name: 'SBI LARGE & MIDCAP FUND', isin: 'INF200K01UJ5', holdings: 90 }
  };

  const funds = await prisma.mutualFund.findMany({
    where: { schemeCode: { in: allTenCodes } },
    include: {
      _count: { select: { holdings: true } },
      holdings: {
        select: {
          percentageOfNav: true,
          marketValueInInr: true,
          portfolioMonth: true,
          security: { select: { isin: true, name: true, assetType: true } }
        }
      }
    }
  });

  for (const f of funds) {
    const exp = expectedTen[f.schemeCode];
    const count = f._count.holdings;
    const isinMatch = f.isin === exp.isin;
    const countMatch = count === exp.holdings;

    // Check portfolioMonth for all holdings
    const wrongMonth = f.holdings.filter(h => h.portfolioMonth.toISOString().slice(0, 10) !== '2026-09-30');
    // Check total percentage sum
    const sumPct = f.holdings.reduce((sum, h) => sum + parseFloat(h.percentageOfNav), 0);
    const sumVal = f.holdings.reduce((sum, h) => sum + parseFloat(h.marketValueInInr), 0);

    const statusStr = (isinMatch && countMatch && wrongMonth.length === 0) ? 'OK' : 'MISMATCH';
    if (statusStr === 'MISMATCH') passed = false;

    console.log(`  - [${f.schemeCode}] ${f.schemeName}:`);
    console.log(`      Holdings: ${count}/${exp.holdings} | ISIN: ${f.isin} | Status: ${f.portfolioStatus} | Check: ${statusStr}`);
    console.log(`      Allocation Sum: ${sumPct.toFixed(3)}% | AUM: ₹${(sumVal / 1e7).toFixed(2)} Cr | Month: 2026-09-30`);
  }

  // 3. Scheme 151892 Identity & Status
  console.log('\n[3] Scheme 151892 Identity & Status:');
  const scheme151892 = await prisma.mutualFund.findUnique({
    where: { schemeCode: '151892' },
    include: { _count: { select: { holdings: true } } }
  });
  console.log(`  - [151892] ${scheme151892.schemeName}`);
  console.log(`  - Holdings Count: ${scheme151892._count.holdings} (Expected: 0)`);
  console.log(`  - Portfolio Status: ${scheme151892.portfolioStatus} (Expected: PORTFOLIO_UNAVAILABLE)`);
  console.log(`  - AMFI Status: ${scheme151892.amfiStatus} (Expected: AMFI_MASTER_VERIFIED)`);
  if (scheme151892._count.holdings !== 0 || scheme151892.portfolioStatus !== 'PORTFOLIO_UNAVAILABLE') {
    console.error('FAIL: Scheme 151892 integrity compromised!');
    passed = false;
  }

  // 4. Security Identifier Breakdown
  console.log('\n[4] Security Identifiers Breakdown:');
  const allSecurities = await prisma.security.findMany();
  const validIsins = allSecurities.filter(s => /^[A-Z]{2}[A-Z0-9]{9}\d$/i.test(s.isin));
  const syntheticCash = allSecurities.filter(s => s.isin.startsWith('SYN-') || !/^[A-Z]{2}[A-Z0-9]{9}\d$/i.test(s.isin));
  console.log(`  - Total Unique Securities: ${allSecurities.length}`);
  console.log(`  - Standard ISIN Securities: ${validIsins.length} (Equities, Debt Bonds, SDLs, T-Bills, REITs, FoF)`);
  console.log(`  - Cash / TREPS / Synthetic Identifiers: ${syntheticCash.length}`);
  syntheticCash.forEach(s => {
    console.log(`      * [${s.isin}] ${s.name} (${s.assetType})`);
  });

  // 5. Backend Fastify API HTTP Endpoints Verification
  console.log('\n[5] Backend Fastify API HTTP Endpoints Verification:');
  const apiBase = 'http://127.0.0.1:5001';

  try {
    const health = await fetchJson(`${apiBase}/api/health`);
    console.log(`  - GET /api/health: HTTP ${health.status} | status: ${health.body.status}`);

    const verifiedFunds = await fetchJson(`${apiBase}/api/funds?portfolio_status=PORTFOLIO_VERIFIED`);
    const verifiedTotal = verifiedFunds.body?.pagination?.total;
    console.log(`  - GET /api/funds?portfolio_status=PORTFOLIO_VERIFIED: HTTP ${verifiedFunds.status} | total: ${verifiedTotal} (Expected: 10)`);
    if (verifiedTotal !== 10) {
      console.error('FAIL: /api/funds?portfolio_status=PORTFOLIO_VERIFIED total is not 10!');
      passed = false;
    }

    // Verify detail endpoints for the 5 newly ingested funds
    const newlyIngestedExpected = {
      '143269': 44,
      '147481': 50,
      '148958': 80,
      '119727': 31,
      '119721': 90
    };

    for (const [code, expCount] of Object.entries(newlyIngestedExpected)) {
      const fundDetail = await fetchJson(`${apiBase}/api/funds/${code}`);
      const schemeName = fundDetail.body?.data?.fund?.schemeName;
      const hCount = fundDetail.body?.data?.holdings ? fundDetail.body.data.holdings.length : 0;
      console.log(`  - GET /api/funds/${code}: HTTP ${fundDetail.status} | name: ${schemeName} | holdings: ${hCount} (Expected: ${expCount})`);
      if (fundDetail.status !== 200 || hCount !== expCount) {
        console.error(`FAIL: Fund detail endpoint for ${code} failed! Expected ${expCount}, got ${hCount}`);
        passed = false;
      }
    }

    // Verify detail endpoints for sample securities
    const sec1 = await fetchJson(`${apiBase}/api/securities/INF879O01068`);
    console.log(`  - GET /api/securities/INF879O01068 (PPLF units): HTTP ${sec1.status} | name: ${sec1.body?.data?.security?.name}`);
    if (sec1.status !== 200) passed = false;

    const sec2 = await fetchJson(`${apiBase}/api/securities/US02079K3059`);
    console.log(`  - GET /api/securities/US02079K3059 (Alphabet Inc.): HTTP ${sec2.status} | name: ${sec2.body?.data?.security?.name}`);
    if (sec2.status !== 200) passed = false;

    const sec3 = await fetchJson(`${apiBase}/api/securities/SYN-TREPS-MKT`);
    console.log(`  - GET /api/securities/SYN-TREPS-MKT (TREPS): HTTP ${sec3.status} | name: ${sec3.body?.data?.security?.name}`);
    if (sec3.status !== 200) passed = false;

  } catch (apiErr) {
    console.error('API Verification error:', apiErr.message);
    passed = false;
  }

  // 6. Batch Sync Logs Verification
  console.log('\n[6] Batch Sync Logs Verification:');
  const syncLogs = await prisma.batchSyncLog.findMany({
    where: { syncType: 'MONTHLY_HOLDINGS' },
    orderBy: { id: 'desc' },
    take: 5
  });
  console.log(`  Recent Monthly Holdings Sync Logs (${syncLogs.length}):`);
  syncLogs.forEach(l => {
    console.log(`  - Log ID: ${l.id} | Scheme ID: ${l.mutualFundId} | Records: ${l.recordsProcessed} | Status: ${l.status} | Source: ${l.source}`);
  });

  console.log('\n' + '='.repeat(75));
  if (passed) {
    console.log('>>> ALL TASK 9 VERIFICATION CHECKS PASSED (100%) <<<');
  } else {
    console.log('>>> SOME VERIFICATION CHECKS FAILED <<<');
  }
  console.log('='.repeat(75));

  return passed;
}

verifyAll()
  .then(ok => {
    process.exit(ok ? 0 : 1);
  })
  .catch(err => {
    console.error('Verification failed with exception:', err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
