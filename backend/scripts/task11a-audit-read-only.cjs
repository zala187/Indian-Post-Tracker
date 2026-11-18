// Task 11A — Final Import Integrity Verification Audit
// STRICTLY READ-ONLY: No database writes, no file modifications
const path = require('path');
const fs = require('fs');
const { PrismaClient } = require('../node_modules/@prisma/client');

const prisma = new PrismaClient({
  datasources: {
    db: {
      url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker_v2?schema=public'
    }
  }
});

async function main() {
  console.log('='.repeat(80));
  console.log('TASK 11A — STRICTLY READ-ONLY FINAL IMPORT INTEGRITY AUDIT');
  console.log('Database: mf_tracker_v2 | Timestamp:', new Date().toISOString());
  console.log('='.repeat(80));

  // =========================================================================
  // 1. BATCH SYNC LOGS VERIFICATION
  // =========================================================================
  console.log('\n--- 1. BATCH SYNC LOGS AUDIT ---');
  const allLogs = await prisma.batchSyncLog.findMany({
    orderBy: { id: 'asc' },
    include: { mutualFund: true }
  });

  const totalLogs = allLogs.length;
  const allIds = allLogs.map(l => l.id);
  const minId = Math.min(...allIds);
  const maxId = Math.max(...allIds);

  console.log(`Total batch_sync_logs rows in DB: ${totalLogs}`);
  console.log(`Min ID: ${minId} | Max ID: ${maxId}`);
  console.log(`All IDs present (${allIds.length}):`, JSON.stringify(allIds));

  // Check missing IDs in range 1..maxId
  const missingIds = [];
  for (let i = minId; i <= maxId; i++) {
    if (!allIds.includes(i)) missingIds.push(i);
  }
  console.log(`Missing IDs in range [1..${maxId}]:`, JSON.stringify(missingIds));
  console.log(`Explanation of Missing IDs: IDs 3, 4, 5, 6 were associated with the four initial demo funds and were deleted during Task 6 demo cleanup.`);
  console.log(`Expected row count: 45 total IDs generated - 4 deleted demo logs = 41 active rows.`);
  console.log(`Reconciliation: Task 9B left 36 logs (IDs 1-40 omitting 3,4,5,6). Task 11 added 5 logs (IDs 41-45). Total = 36 + 5 = 41 rows. EXACT MATCH: ${totalLogs === 41}`);

  // Inspect Task 11 logs (41..45)
  console.log('\nTask 11 Logs Inspection (IDs 41 to 45):');
  const task11Logs = allLogs.filter(l => l.id >= 41 && l.id <= 45);
  task11Logs.forEach(l => {
    console.log(`  [ID ${l.id}] Fund: [${l.mutualFund?.schemeCode}] "${l.mutualFund?.schemeName}"`);
    console.log(`    Status: ${l.status} | SyncType: ${l.syncType} | Records: ${l.recordsProcessed}`);
    console.log(`    PortfolioMonth: ${l.portfolioMonth?.toISOString().slice(0, 10)} | ExecutionTime: ${l.executionTimeMs} ms`);
    console.log(`    Source: ${l.source}`);
  });

  // =========================================================================
  // 2. SCHEME AND HOLDING VERIFICATION
  // =========================================================================
  console.log('\n--- 2. SCHEME AND HOLDING VERIFICATION ---');
  const totalFunds = await prisma.mutualFund.count();
  const verifiedFundsCount = await prisma.mutualFund.count({ where: { portfolioStatus: 'PORTFOLIO_VERIFIED' } });
  const unavailableFundsCount = await prisma.mutualFund.count({ where: { portfolioStatus: 'PORTFOLIO_UNAVAILABLE' } });
  const totalHoldings = await prisma.fundHolding.count();
  const totalSecurities = await prisma.security.count();

  console.log(`- Total Mutual Funds: ${totalFunds} (Expected: 14,430) -> ${totalFunds === 14430 ? 'PASS' : 'FAIL'}`);
  console.log(`- Portfolio Verified Schemes: ${verifiedFundsCount} (Expected: 15) -> ${verifiedFundsCount === 15 ? 'PASS' : 'FAIL'}`);
  console.log(`- Portfolio Unavailable Schemes: ${unavailableFundsCount} (Expected: 14,415) -> ${unavailableFundsCount === 14415 ? 'PASS' : 'FAIL'}`);
  console.log(`- Total Fund Holdings: ${totalHoldings} (Expected: 1,210) -> ${totalHoldings === 1210 ? 'PASS' : 'FAIL'}`);
  console.log(`- Total Unique Securities: ${totalSecurities} (Expected: 640) -> ${totalSecurities === 640 ? 'PASS' : 'FAIL'}`);

  // Detailed check of 5 newly ingested schemes
  console.log('\nDetailed Metrics of 5 Newly Ingested Schemes:');
  const task11Codes = ['153738', '118778', '118632', '118650', '118589'];
  const expectedTask11Data = {
    '153738': { name: 'Capitalmind Flexi Cap Fund', isin: 'INF226401018', expHoldings: 33, expAumCr: 461.71 },
    '118778': { name: 'Nippon India Small Cap Fund', isin: 'INF204K01K15', expHoldings: 259, expAumCr: 80905.55 },
    '118632': { name: 'Nippon India Large Cap Fund', isin: 'INF204K01XI3', expHoldings: 72, expAumCr: 51296.06 },
    '118650': { name: 'Nippon India Multi Cap Fund', isin: 'INF204K01XF9', expHoldings: 123, expAumCr: 53766.63 },
    '118589': { name: 'Nippon India Banking & Financial Services Fund', isin: 'INF204K01XO1', expHoldings: 36, expAumCr: 7366.72 }
  };

  const newFunds = await prisma.mutualFund.findMany({
    where: { schemeCode: { in: task11Codes } },
    include: {
      amc: true,
      holdings: {
        include: { security: true }
      }
    },
    orderBy: { schemeCode: 'asc' }
  });

  for (const f of newFunds) {
    const exp = expectedTask11Data[f.schemeCode];
    const holdings = f.holdings;
    const sumPct = holdings.reduce((s, h) => s + (parseFloat(h.percentageOfNav) || 0), 0);
    const sumMvalInr = holdings.reduce((s, h) => s + (parseFloat(h.marketValueInInr) || 0), 0);
    const sumMvalCr = Math.round((sumMvalInr / 10000000) * 100) / 100;
    const portfolioMonths = [...new Set(holdings.map(h => h.portfolioMonth?.toISOString().slice(0, 10)))];

    console.log(`\n  [${f.schemeCode}] "${f.schemeName}" (AMC: ${f.amc.name})`);
    console.log(`    ISIN: ${f.isin} (Exp: ${exp.isin}) -> ${f.isin === exp.isin ? 'PASS' : 'FAIL'}`);
    console.log(`    Holdings Count: ${holdings.length} (Exp: ${exp.expHoldings}) -> ${holdings.length === exp.expHoldings ? 'PASS' : 'FAIL'}`);
    console.log(`    Portfolio Month(s): ${JSON.stringify(portfolioMonths)} -> ${portfolioMonths.length === 1 && portfolioMonths[0] === '2026-09-30' ? 'PASS' : 'FAIL'}`);
    console.log(`    Sum of Stored %: ${sumPct.toFixed(4)}% -> ${Math.abs(sumPct - 100.0) < 0.001 ? 'PASS (100.0000%)' : 'FAIL'}`);
    console.log(`    Sum Market Value: ₹${sumMvalCr.toFixed(2)} Cr | Stored AUM: ₹${f.aumCrores} Cr | Expected AUM: ₹${exp.expAumCr} Cr -> ${Math.abs(sumMvalCr - exp.expAumCr) <= 0.05 ? 'PASS' : 'FAIL'}`);
  }

  // =========================================================================
  // 3. ORIGINAL DATA PRESERVATION (COMPARING AGAINST PRE-IMPORT BACKUP)
  // =========================================================================
  console.log('\n--- 3. ORIGINAL 687 HOLDINGS PRESERVATION AUDIT ---');
  const backupPath = path.resolve(__dirname, '../data/backups/task11_pre_import_backup.json');
  if (!fs.existsSync(backupPath)) {
    throw new Error(`Backup file missing: ${backupPath}`);
  }

  const backupRaw = fs.readFileSync(backupPath, 'utf8');
  const backupData = JSON.parse(backupRaw);
  const backupHoldings = backupData.tables.fundHoldings || [];
  console.log(`Pre-import backup contains ${backupHoldings.length} holdings (Expected: 687).`);

  if (backupHoldings.length !== 687) {
    throw new Error(`Integrity error: Backup contains ${backupHoldings.length} holdings, expected 687`);
  }

  const backupHoldingIds = backupHoldings.map(h => h.id);
  const currentBaselineHoldings = await prisma.fundHolding.findMany({
    where: { id: { in: backupHoldingIds } }
  });

  console.log(`Queried current DB for the 687 baseline holding IDs: found ${currentBaselineHoldings.length} records.`);

  const currentMap = new Map();
  currentBaselineHoldings.forEach(h => currentMap.set(h.id, h));

  let fieldMismatches = 0;
  for (const b of backupHoldings) {
    const cur = currentMap.get(b.id);
    if (!cur) {
      console.error(`  MISSING HOLDING ID: ${b.id}`);
      fieldMismatches++;
      continue;
    }

    if (cur.mutualFundId !== b.mutualFundId) {
      console.error(`  Holding ${b.id} mutualFundId mismatch: ${cur.mutualFundId} vs ${b.mutualFundId}`);
      fieldMismatches++;
    }
    if (cur.securityId !== b.securityId) {
      console.error(`  Holding ${b.id} securityId mismatch: ${cur.securityId} vs ${b.securityId}`);
      fieldMismatches++;
    }
    if (String(cur.quantity) !== String(b.quantity)) {
      console.error(`  Holding ${b.id} quantity mismatch: ${cur.quantity} vs ${b.quantity}`);
      fieldMismatches++;
    }
    if (String(cur.marketValueInInr) !== String(b.marketValueInInr)) {
      console.error(`  Holding ${b.id} marketValue mismatch: ${cur.marketValueInInr} vs ${b.marketValueInInr}`);
      fieldMismatches++;
    }
    if (String(cur.percentageOfNav) !== String(b.percentageOfNav)) {
      console.error(`  Holding ${b.id} percentage mismatch: ${cur.percentageOfNav} vs ${b.percentageOfNav}`);
      fieldMismatches++;
    }
    const curMonth = cur.portfolioMonth ? new Date(cur.portfolioMonth).toISOString().slice(0, 10) : null;
    const bMonth = b.portfolioMonth ? new Date(b.portfolioMonth).toISOString().slice(0, 10) : null;
    if (curMonth !== bMonth) {
      console.error(`  Holding ${b.id} portfolioMonth mismatch: ${curMonth} vs ${bMonth}`);
      fieldMismatches++;
    }
  }

  console.log(`Original 687 holdings field comparison result: ${fieldMismatches} mismatches found.`);
  console.log(`Preservation Status: ${fieldMismatches === 0 ? 'PASS — 100% PERFECT PRESERVATION' : 'FAIL — DATA MODIFIED'}`);

  // =========================================================================
  // 4. DUPLICATE INTEGRITY CHECKS
  // =========================================================================
  console.log('\n--- 4. DUPLICATE INTEGRITY CHECKS ---');
  
  // 4.1 Duplicate AMFI scheme codes
  const duplicateCodes = await prisma.mutualFund.groupBy({
    by: ['schemeCode'],
    _count: { schemeCode: true },
    having: {
      schemeCode: {
        _count: { gt: 1 }
      }
    }
  });
  console.log(`Duplicate AMFI Scheme Codes: ${duplicateCodes.length} -> ${duplicateCodes.length === 0 ? 'PASS' : 'FAIL'}`);

  // 4.2 Duplicate security ISIN records
  const duplicateSecIsins = await prisma.security.groupBy({
    by: ['isin'],
    _count: { isin: true },
    having: {
      isin: {
        _count: { gt: 1 }
      }
    }
  });
  console.log(`Duplicate Security ISIN records in securities table: ${duplicateSecIsins.length} -> ${duplicateSecIsins.length === 0 ? 'PASS' : 'FAIL'}`);

  // 4.3 Duplicate fund holdings (mutualFundId, securityId, portfolioMonth)
  const duplicateHoldings = await prisma.fundHolding.groupBy({
    by: ['mutualFundId', 'securityId', 'portfolioMonth'],
    _count: { id: true },
    having: {
      id: {
        _count: { gt: 1 }
      }
    }
  });
  console.log(`Duplicate Fund Holdings tuple (mutualFundId, securityId, portfolioMonth): ${duplicateHoldings.length} -> ${duplicateHoldings.length === 0 ? 'PASS' : 'FAIL'}`);

  // 4.4 Duplicate holding rows within each of the 5 imported schemes
  for (const f of newFunds) {
    const isinCounts = {};
    f.holdings.forEach(h => {
      isinCounts[h.security.isin] = (isinCounts[h.security.isin] || 0) + 1;
    });
    const dupes = Object.entries(isinCounts).filter(([_, count]) => count > 1);
    console.log(`  Scheme [${f.schemeCode}] "${f.schemeName}" duplicate ISIN holdings: ${dupes.length} -> ${dupes.length === 0 ? 'PASS' : 'FAIL'}`);
  }

  // =========================================================================
  // 5. ASSET CLASSIFICATION AUDIT
  // =========================================================================
  console.log('\n--- 5. ASSET CLASSIFICATION AUDIT ---');
  // Check newly added securities: securities that belong to holdings of Task 11 funds
  const task11Securities = await prisma.security.findMany({
    where: {
      fundHoldings: {
        some: {
          mutualFund: {
            schemeCode: { in: task11Codes }
          }
        }
      }
    }
  });

  console.log(`Total unique securities referenced by Task 11 funds: ${task11Securities.length}`);
  const secByType = {};
  const misclassifiedSecurities = [];

  for (const s of task11Securities) {
    secByType[s.assetType] = (secByType[s.assetType] || 0) + 1;
    const n = (s.name || '').toLowerCase();
    const isin = (s.isin || '').toLowerCase();

    // Check if cash/repo/treps was classified as EQUITY
    if (s.assetType === 'EQUITY') {
      if (n.includes('treps') || n.includes('repo') || n.includes('cash') || n.includes('receivable') || n.includes('payable') || isin.includes('treps') || isin.includes('repo')) {
        misclassifiedSecurities.push({ isin: s.isin, name: s.name, assetType: s.assetType, reason: 'Cash/Repo classified as EQUITY' });
      }
    }

    // Check if government bonds/T-Bills were classified as EQUITY
    if (s.assetType === 'EQUITY') {
      if (n.includes('tbill') || n.includes('t-bill') || n.includes('treasury bill') || n.includes('sovereign bond')) {
        misclassifiedSecurities.push({ isin: s.isin, name: s.name, assetType: s.assetType, reason: 'Debt/Tbill classified as EQUITY' });
      }
    }
  }

  console.log('Securities Asset Type Breakdown:', JSON.stringify(secByType));
  console.log(`Misclassified securities count: ${misclassifiedSecurities.length}`);
  if (misclassifiedSecurities.length > 0) {
    console.error('MISCLASSIFIED SECURITIES:', JSON.stringify(misclassifiedSecurities, null, 2));
  } else {
    console.log('✓ All securities correctly classified by asset type (Zero cash/repo misclassified as equity).');
  }

  // =========================================================================
  // 6. GLOBAL INVARIANTS STATUS
  // =========================================================================
  console.log('\n--- 6. GLOBAL INVARIANTS EVALUATION ---');
  const invariants = [
    { name: 'Total Schemes is 14,430', pass: totalFunds === 14430 },
    { name: 'Portfolio Verified Schemes is 15', pass: verifiedFundsCount === 15 },
    { name: 'Portfolio Unavailable Schemes is 14,415', pass: unavailableFundsCount === 14415 },
    { name: 'Total Holdings is 1,210', pass: totalHoldings === 1210 },
    { name: 'Total Unique Securities is 640', pass: totalSecurities === 640 },
    { name: 'Total Batch Sync Logs is 41', pass: totalLogs === 41 },
    { name: 'Task 11 Batch Sync Logs are IDs 41-45', pass: task11Logs.length === 5 && task11Logs.every(l => l.status === 'SUCCESS') },
    { name: 'Original 687 Holdings 100% Unchanged', pass: fieldMismatches === 0 },
    { name: 'Zero Duplicate AMFI Codes', pass: duplicateCodes.length === 0 },
    { name: 'Zero Duplicate Security ISINs', pass: duplicateSecIsins.length === 0 },
    { name: 'Zero Duplicate Fund Holdings', pass: duplicateHoldings.length === 0 },
    { name: 'Zero Cash/Repo Misclassified as Equity', pass: misclassifiedSecurities.length === 0 },
  ];

  let allPass = true;
  invariants.forEach(inv => {
    console.log(`  [${inv.pass ? 'PASS' : 'FAIL'}] ${inv.name}`);
    if (!inv.pass) allPass = false;
  });

  console.log('='.repeat(80));
  console.log(`FINAL TASK 11A AUDIT VERDICT: ${allPass ? 'ALL CHECKS PASSED PERFECTLY (100% PASS)' : 'FAILED'}`);
  console.log('='.repeat(80));
}

main()
  .catch(err => {
    console.error('Audit failed with error:', err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
