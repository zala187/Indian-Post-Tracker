// Comprehensive Verification Script for Task 6: Final Data Cleanup
const fs = require('fs');
const path = require('path');
const http = require('http');
const { PrismaClient } = require('../node_modules/@prisma/client');

const prisma = new PrismaClient({
  datasources: { db: { url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker_v2?schema=public' } }
});

function httpGet(url) {
  return new Promise((resolve, reject) => {
    http.get(url, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, body: JSON.parse(data) });
        } catch (e) {
          resolve({ status: res.statusCode, body: data });
        }
      });
    }).on('error', reject);
  });
}

async function verifyTask6() {
  console.log('======================================================================');
  console.log('   TASK 6: FINAL DATA CLEANUP COMPREHENSIVE VERIFICATION REPORT      ');
  console.log('   Database: mf_tracker_v2 | Server: http://127.0.0.1:5001             ');
  console.log('======================================================================\n');

  let allPassed = true;
  function check(passed, message, details = null) {
    if (passed) {
      console.log(`  ✓ PASS: ${message}`);
    } else {
      console.error(`  ✗ FAIL: ${message}`);
      if (details) console.error('    Details:', details);
      allPassed = false;
    }
  }

  // 1. Database Connection & Total Counts
  console.log('[1/7] Database Totals Verification...');
  const [dbInfo] = await prisma.$queryRaw`SELECT current_database() as db;`;
  check(dbInfo.db === 'mf_tracker_v2', `Target database is mf_tracker_v2 (Got: ${dbInfo.db})`);

  const totalFunds = await prisma.mutualFund.count();
  const totalHoldings = await prisma.fundHolding.count();
  const totalSecurities = await prisma.security.count();
  const totalSyncLogs = await prisma.batchSyncLog.count();

  check(totalFunds === 5, `Total Mutual Funds in DB: 5 (Got: ${totalFunds})`);
  check(totalHoldings === 392, `Total Holdings in DB: 392 (Got: ${totalHoldings})`);
  check(totalSecurities === 283, `Total Securities in DB: 283 (Got: ${totalSecurities})`);
  check(totalSyncLogs === 22, `Total Sync Logs in DB: 22 (Got: ${totalSyncLogs})`);

  // 2. Verified Demo Schemes Deletion
  console.log('\n[2/7] Confirming Deletion of 4 Demo Schemes & 30 Demo Holdings...');
  const demoCodes = ['118778', '119280', '145552', '145892'];
  const remainingDemoFunds = await prisma.mutualFund.findMany({
    where: { schemeCode: { in: demoCodes } }
  });
  check(remainingDemoFunds.length === 0, `All 4 demo schemes deleted from mutual_funds (Found: ${remainingDemoFunds.length})`);

  const remainingDemoHoldings = await prisma.fundHolding.findMany({
    where: { mutualFund: { schemeCode: { in: demoCodes } } }
  });
  check(remainingDemoHoldings.length === 0, `All 30 demo holdings deleted from fund_holdings (Found: ${remainingDemoHoldings.length})`);

  // 3. Confirm Deletion of Exclusive Demo Securities & Preservation of Shared
  console.log('\n[3/7] Confirming Securities Separation (14 Exclusive Deleted, 9 Shared Preserved)...');
  const exclusiveDemoIsins = [
    'INE04I401011', 'IN0020230085', 'IN0020240019', 'INE261F08DV6',
    'INE020B08EU2', 'INE040A08476', 'INE134E08MW5', 'INE115A07PR9',
    'IN002024X025', 'IN002024Y024', 'SYN-BANK-FD-COLLATERAL',
    'INF179K01131', 'INF204K01844', 'INF200K01UT3'
  ];
  const foundDeletedSec = await prisma.security.findMany({
    where: { isin: { in: exclusiveDemoIsins } }
  });
  check(foundDeletedSec.length === 0, `All 14 exclusive demo securities deleted (Found: ${foundDeletedSec.length})`);

  const sharedIsins = [
    'INE040A01034', 'INE002A01018', 'INE238A01034', 'INE935N01020',
    'INE974X01010', 'INE120A01034', 'SYN-TREPS-MKT', 'SYN-NET-RECEIVABLES', 'SYN-RBI-REV-REPO'
  ];
  const foundSharedSec = await prisma.security.findMany({
    where: { isin: { in: sharedIsins } }
  });
  check(foundSharedSec.length === 9, `All 9 shared securities preserved in securities table (Found: ${foundSharedSec.length}/9)`);

  // 4. Exact Preservation of 5 Live Schemes & 392 Holdings
  console.log('\n[4/7] Auditing 5 Preserved Live Schemes & 392 Authentic Holdings...');
  const expectedLiveSchemes = {
    '122639': { name: 'Parag Parikh Flexi Cap Fund', holdings: 102, isin: 'INF879001027' },
    '118668': { name: 'Nippon India Growth Mid Cap Fund', holdings: 101, isin: null },
    '118989': { name: 'HDFC Mid Cap Fund', holdings: 81, isin: 'INF179K01XQ0' },
    '119598': { name: 'SBI Large Cap Fund', holdings: 59, isin: null },
    '119018': { name: 'HDFC Large Cap Fund', holdings: 49, isin: 'INF179K01YV8' },
  };

  const liveFunds = await prisma.mutualFund.findMany({
    orderBy: { schemeCode: 'asc' },
    include: { _count: { select: { holdings: true } } }
  });

  check(liveFunds.length === 5, `Exactly 5 active schemes in database (Got: ${liveFunds.length})`);

  for (const f of liveFunds) {
    const exp = expectedLiveSchemes[f.schemeCode];
    check(Boolean(exp), `Scheme ${f.schemeCode} is an approved authentic scheme`);
    check(f._count.holdings === exp.holdings, `Scheme ${f.schemeCode} (${exp.name}): Preserved exactly ${exp.holdings} holdings (Got: ${f._count.holdings})`);
    if (exp.isin) {
      check(f.isin === exp.isin, `Scheme ${f.schemeCode} ISIN preserved: ${exp.isin} (Got: ${f.isin})`);
    }
  }

  // 5. Zero Duplicate Holdings
  console.log('\n[5/7] Verifying Zero Duplicate Holdings...');
  const duplicates = await prisma.$queryRaw`
    SELECT "mutual_fund_id", "security_id", "portfolio_month", COUNT(*) as cnt
    FROM "fund_holdings"
    GROUP BY "mutual_fund_id", "security_id", "portfolio_month"
    HAVING COUNT(*) > 1;
  `;
  check(duplicates.length === 0, `Zero duplicate holdings across entire database (Found: ${duplicates.length})`);

  // 6. Scheme 151892 NO_SOURCE Preservation
  console.log('\n[6/7] Scheme 151892 NO_SOURCE Invariant Check...');
  const fund151892 = await prisma.mutualFund.findUnique({ where: { schemeCode: '151892' } });
  check(fund151892 === null, `Scheme 151892 has no fund record in mutual_funds (null)`);

  const log151892 = await prisma.batchSyncLog.findFirst({
    where: {
      status: 'NO_SOURCE',
      OR: [{ source: { contains: '151892' } }, { errorMessage: { contains: '151892' } }]
    }
  });
  check(log151892 !== null, `Scheme 151892 NO_SOURCE log preserved in batch_sync_logs`);
  if (log151892) {
    check(log151892.recordsProcessed === 0, `Scheme 151892 log recordsProcessed is 0`);
  }

  // 7. Live Fastify API Integration Checks
  console.log('\n[7/7] Live Fastify API Endpoint Checks (http://127.0.0.1:5001)...');
  try {
    const fundsApi = await httpGet('http://127.0.0.1:5001/api/funds');
    check(fundsApi.status === 200, `GET /api/funds returns HTTP 200`);
    check(fundsApi.body.pagination.total === 5, `API returns total: 5 funds`);
    check(fundsApi.body.data.length === 5, `API returns 5 fund records`);
    check(fundsApi.body.data.every(f => f.isDemoData === false), `All 5 funds have isDemoData: false`);

    // Verify 404 for deleted demo funds
    for (const code of demoCodes) {
      const res = await httpGet(`http://127.0.0.1:5001/api/funds/${code}`);
      check(res.status === 404, `GET /api/funds/${code} returns HTTP 404 Not Found (Deleted)`);
    }

    // Verify 200 for live funds
    const hdfcMidCapRes = await httpGet('http://127.0.0.1:5001/api/funds/118989');
    check(hdfcMidCapRes.status === 200, `GET /api/funds/118989 returns HTTP 200`);
    check(hdfcMidCapRes.body.data.holdings.length === 81, `HDFC Mid Cap has all 81 holdings via API`);

    const ppfasRes = await httpGet('http://127.0.0.1:5001/api/funds/122639');
    check(ppfasRes.status === 200, `GET /api/funds/122639 returns HTTP 200`);
    check(ppfasRes.body.data.holdings.length === 102, `PPFAS Flexi Cap has all 102 holdings via API`);

  } catch (err) {
    check(false, `API call failed: ${err.message}`);
  }

  // Check Backup Files
  const sqlBackup = path.resolve(__dirname, '../data/backups/mf_tracker_v2_pre_cleanup_backup.sql');
  const jsonBackup = path.resolve(__dirname, '../data/backups/mf_tracker_v2_pre_cleanup_backup.json');
  check(fs.existsSync(sqlBackup) && fs.statSync(sqlBackup).size > 90000, `PostgreSQL native SQL backup exists: ${sqlBackup} (${fs.statSync(sqlBackup).size} bytes)`);
  check(fs.existsSync(jsonBackup) && fs.statSync(jsonBackup).size > 250000, `JSON dual backup exists: ${jsonBackup} (${fs.statSync(jsonBackup).size} bytes)`);

  console.log('\n======================================================================');
  if (allPassed) {
    console.log('   >>> ALL TASK 6 VERIFICATION CHECKS PASSED (100% CLEAN) <<<        ');
  } else {
    console.error('   >>> SOME VERIFICATION CHECKS FAILED! REVIEW REPORT ABOVE <<<      ');
  }
  console.log('======================================================================');

  await prisma.$disconnect();
}

verifyTask6().catch(console.error);
