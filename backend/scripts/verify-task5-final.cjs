// Comprehensive Verification Script for Task 5: Complete Remaining Real Data Coverage
const { PrismaClient } = require('../node_modules/@prisma/client');
const prisma = new PrismaClient({
  datasources: {
    db: { url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker_v2?schema=public' }
  }
});

async function runTask5Verification() {
  console.log('======================================================================');
  console.log('   TASK 5: FINAL VERIFICATION AUDIT REPORT                            ');
  console.log('   Database: mf_tracker_v2                                            ');
  console.log('======================================================================\n');

  let allChecksPassed = true;
  function check(passed, message, details = null) {
    if (passed) {
      console.log(`  ✓ PASS: ${message}`);
    } else {
      console.error(`  ✗ FAIL: ${message}`);
      if (details) console.error('    Details:', details);
      allChecksPassed = false;
    }
  }

  // 1. Connection check
  const [dbInfo] = await prisma.$queryRaw`SELECT current_database() as db;`;
  check(dbInfo.db === 'mf_tracker_v2', `Connected to target database mf_tracker_v2 (Got: ${dbInfo.db})`);

  // 2. Scheme Holdings Breakdown
  console.log('\n[1/6] Verifying Holdings Counts & Untouched Scheme Invariants...');
  const funds = await prisma.mutualFund.findMany({
    orderBy: { schemeCode: 'asc' },
    include: {
      amc: true,
      _count: { select: { holdings: true } }
    }
  });

  const expectedCounts = {
    '118668': { name: 'Nippon India Growth Mid Cap Fund', count: 101, isLive: true },
    '118778': { name: 'Nippon India Small Cap Fund - Direct Plan - Growth [DEMO FIXTURE]', count: 7, isLive: false },
    '118989': { name: 'HDFC Mid Cap Fund', count: 81, isLive: true },
    '119018': { name: 'HDFC Large Cap Fund', count: 49, isLive: true },
    '119280': { name: 'Kotak Multi Asset Allocator Fund of Funds - Direct - Growth [DEMO FIXTURE]', count: 8, isLive: false },
    '119598': { name: 'SBI Large Cap Fund', count: 59, isLive: true },
    '122639': { name: 'Parag Parikh Flexi Cap Fund', count: 102, isLive: true },
    '145552': { name: 'Mirae Asset Liquid Fund - Direct Plan - Growth [DEMO FIXTURE]', count: 6, isLive: false },
    '145892': { name: 'SBI Corporate Bond Fund - Direct Plan - Growth [DEMO FIXTURE]', count: 9, isLive: false },
  };

  let totalLive = 0;
  let totalDemo = 0;

  for (const f of funds) {
    const exp = expectedCounts[f.schemeCode];
    if (!exp) {
      check(false, `Unexpected scheme code found in DB: ${f.schemeCode}`);
      continue;
    }
    const match = f._count.holdings === exp.count;
    check(match, `Scheme ${f.schemeCode} (${exp.name}): Expected ${exp.count} holdings, found ${f._count.holdings}`);
    if (exp.isLive) totalLive += f._count.holdings;
    else totalDemo += f._count.holdings;
  }

  check(totalLive === 392, `Total Live Authentic Holdings: 392 (Got ${totalLive})`);
  check(totalDemo === 30, `Total Demo Fixture Holdings: 30 (Got ${totalDemo})`);

  const totalHoldingsInDb = await prisma.fundHolding.count();
  check(totalHoldingsInDb === 422, `Total holdings in DB: 422 (Got ${totalHoldingsInDb})`);

  // 3. Scheme 118989 (HDFC Mid Cap Fund) In-Depth Audit
  console.log('\n[2/6] Auditing Scheme 118989 (HDFC Mid Cap Fund) Holdings & Math...');
  const fund118989 = await prisma.mutualFund.findUnique({
    where: { schemeCode: '118989' },
    include: {
      amc: true,
      holdings: {
        include: { security: true },
        orderBy: { percentageOfNav: 'desc' }
      }
    }
  });

  check(fund118989.isin === 'INF179K01XQ0', `Fund 118989 ISIN is INF179K01XQ0 (Got: ${fund118989.isin})`);
  check(fund118989.schemeName === 'HDFC Mid Cap Fund', `Fund 118989 Name is 'HDFC Mid Cap Fund' (Got: ${fund118989.schemeName})`);
  check(fund118989.category === 'Equity Scheme - Mid Cap Fund', `Category is 'Equity Scheme - Mid Cap Fund' (Got: ${fund118989.category})`);
  check(fund118989.fundManager === 'Chirag Setalvad', `Fund Manager is Chirag Setalvad (Got: ${fund118989.fundManager})`);
  check(fund118989.benchmark === 'NIFTY Midcap 150 TRI', `Benchmark is NIFTY Midcap 150 TRI (Got: ${fund118989.benchmark})`);
  check(fund118989.holdings.length === 81, `Holdings count is exactly 81 (Got: ${fund118989.holdings.length})`);

  const months118989 = new Set(fund118989.holdings.map(h => h.portfolioMonth.toISOString().slice(0, 10)));
  check(months118989.size === 1 && months118989.has('2026-09-30'), `All 81 holdings belong to 2026-09-30 portfolio month (Got: ${Array.from(months118989)})`);

  let sumPct118989 = 0;
  let sumVal118989 = 0;
  for (const h of fund118989.holdings) {
    sumPct118989 += Number(h.percentageOfNav);
    sumVal118989 += Number(h.marketValueInInr);
  }
  check(Math.abs(sumPct118989 - 100.0) < 0.01, `Sum of percentageOfNav is 100.000% (Got: ${sumPct118989.toFixed(3)}%)`);
  check(sumVal118989 === 1018560604000, `Total Portfolio Market Value in INR: ₹1,018,560,604,000 (Got: ₹${sumVal118989})`);
  check(Number(fund118989.aumCrores) === 101856.06, `Fund AUM in Crores matches: ₹101,856.06 Cr (Got: ₹${fund118989.aumCrores})`);

  // 4. Duplicate Check
  console.log('\n[3/6] Verifying Zero Duplicate Holdings...');
  const duplicates = await prisma.$queryRaw`
    SELECT "mutual_fund_id", "security_id", "portfolio_month", COUNT(*) as cnt
    FROM "fund_holdings"
    GROUP BY "mutual_fund_id", "security_id", "portfolio_month"
    HAVING COUNT(*) > 1;
  `;
  check(duplicates.length === 0, `Zero duplicate holdings across entire database (Found: ${duplicates.length})`);

  // 5. Scheme 151892 Audit
  console.log('\n[4/6] Auditing Scheme 151892 (NO_SOURCE Ingestion & Audit Trail)...');
  const fund151892 = await prisma.mutualFund.findUnique({
    where: { schemeCode: '151892' }
  });
  check(fund151892 === null, `Scheme 151892 has NO fabricated fund record in mutual_funds (Verified null)`);

  const log151892 = await prisma.batchSyncLog.findFirst({
    where: {
      status: 'NO_SOURCE',
      OR: [
        { source: { contains: '151892' } },
        { errorMessage: { contains: '151892' } },
        { source: { contains: 'Bajaj' } }
      ]
    },
    orderBy: { id: 'desc' }
  });
  check(log151892 !== null, `Audit log entry found for Scheme 151892 in batch_sync_logs`);
  if (log151892) {
    check(log151892.status === 'NO_SOURCE', `Audit log status is NO_SOURCE (Got: ${log151892.status})`);
    check(log151892.recordsProcessed === 0, `Audit log recordsProcessed is 0 (Got: ${log151892.recordsProcessed})`);
    check(Boolean(log151892.errorMessage), `Audit log contains detailed failure explanation`);
  }

  // 6. Untouched Live Schemes Verification
  console.log('\n[5/6] Verifying Untouched Schemes (119018, 122639, 119598, 118668)...');
  const hdfcLargeCap = await prisma.mutualFund.findUnique({
    where: { schemeCode: '119018' },
    include: { _count: { select: { holdings: true } } }
  });
  check(hdfcLargeCap && hdfcLargeCap._count.holdings === 49, `HDFC Large Cap (119018): 49 holdings completely preserved`);
  check(hdfcLargeCap && hdfcLargeCap.isin === 'INF179K01YV8', `HDFC Large Cap ISIN INF179K01YV8 preserved`);

  const ppfas = await prisma.mutualFund.findUnique({
    where: { schemeCode: '122639' },
    include: { _count: { select: { holdings: true } } }
  });
  check(ppfas && ppfas._count.holdings === 102, `PPFAS Flexi Cap (122639): 102 holdings completely preserved`);

  const sbiLargeCap = await prisma.mutualFund.findUnique({
    where: { schemeCode: '119598' },
    include: { _count: { select: { holdings: true } } }
  });
  check(sbiLargeCap && sbiLargeCap._count.holdings === 59, `SBI Large Cap (119598): 59 holdings completely preserved`);

  const nipponGrowth = await prisma.mutualFund.findUnique({
    where: { schemeCode: '118668' },
    include: { _count: { select: { holdings: true } } }
  });
  check(nipponGrowth && nipponGrowth._count.holdings === 101, `Nippon Growth Mid Cap (118668): 101 holdings completely preserved`);

  // 7. Securities Audit
  console.log('\n[6/6] Verifying Securities Table...');
  const totalSecurities = await prisma.security.count();
  check(totalSecurities === 297, `Total unique securities in DB: 297 (Got: ${totalSecurities})`);

  console.log('\n======================================================================');
  if (allChecksPassed) {
    console.log('   >>> ALL TASK 5 VERIFICATION AUDITS PASSED WITH 100% SUCCESS <<<   ');
  } else {
    console.error('   >>> SOME CHECKS FAILED! REVIEW AUDIT REPORT ABOVE <<<             ');
  }
  console.log('======================================================================');

  await prisma.$disconnect();
}

runTask5Verification().catch(console.error);
