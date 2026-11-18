// Task 12 — Correct Nippon Growth Mid Cap Percentages
// Database: mf_tracker_v2
const path = require('path');
const fs = require('fs');
const { execSync } = require('child_process');
const xlsx = require('xlsx');
const { PrismaClient } = require('../node_modules/@prisma/client');

const prisma = new PrismaClient({
  datasources: { db: { url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker_v2?schema=public' } }
});

const filePath = path.resolve(__dirname, '../data/verified-disclosures/NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls');

async function main() {
  console.log('='.repeat(80));
  console.log('TASK 12: EXECUTE NIPPON GROWTH MID CAP PERCENTAGE CORRECTION');
  console.log('Database: mf_tracker_v2 | Target Scheme: 118668');
  console.log('='.repeat(80));

  // Step 1: Pre-fix Baseline Verification
  console.log('\n[Step 1/5] Verifying Pre-Fix Database Baseline...');
  const totalFunds = await prisma.mutualFund.count();
  const totalHoldings = await prisma.fundHolding.count();
  const totalSecurities = await prisma.security.count();
  const totalSyncLogs = await prisma.batchSyncLog.count();
  const verifiedCount = await prisma.mutualFund.count({ where: { portfolioStatus: 'PORTFOLIO_VERIFIED' } });

  console.log(`  - Total Funds: ${totalFunds} (Expected: 14430)`);
  console.log(`  - Total Holdings: ${totalHoldings} (Expected: 1210)`);
  console.log(`  - Total Securities: ${totalSecurities} (Expected: 640)`);
  console.log(`  - Total Sync Logs: ${totalSyncLogs} (Expected: 41)`);
  console.log(`  - Verified Funds: ${verifiedCount} (Expected: 15)`);

  if (totalFunds !== 14430 || totalHoldings !== 1210 || verifiedCount !== 15) {
    throw new Error('Baseline verification failed before Task 12!');
  }

  // Verify Scheme 118668 current state
  const fundBefore = await prisma.mutualFund.findUnique({
    where: { schemeCode: '118668' },
    include: {
      holdings: {
        include: { security: true },
        orderBy: { id: 'asc' }
      }
    }
  });

  if (!fundBefore || fundBefore.holdings.length !== 101) {
    throw new Error(`Scheme 118668 not found or has ${fundBefore?.holdings.length} holdings instead of 101!`);
  }

  const preSumPct = fundBefore.holdings.reduce((s, h) => s + (parseFloat(h.percentageOfNav) || 0), 0);
  console.log(`  - Scheme 118668 Current Percentage Sum: ${preSumPct.toFixed(4)}% (Expected: 100.6000%)`);

  // Step 2: Create JSON and SQL Backups
  console.log('\n[Step 2/5] Creating Pre-Fix Backups (JSON & SQL)...');
  const backupDir = path.resolve(__dirname, '../data/backups');
  if (!fs.existsSync(backupDir)) fs.mkdirSync(backupDir, { recursive: true });

  const amcs = await prisma.amc.findMany();
  const mutualFunds = await prisma.mutualFund.findMany();
  const securities = await prisma.security.findMany();
  const fundHoldings = await prisma.fundHolding.findMany();
  const batchSyncLogs = await prisma.batchSyncLog.findMany();

  const backupData = {
    metadata: {
      database: 'mf_tracker_v2',
      exportedAt: new Date().toISOString(),
      task: 'TASK_12_PRE_FIX',
      counts: {
        amcs: amcs.length,
        mutualFunds: mutualFunds.length,
        securities: securities.length,
        fundHoldings: fundHoldings.length,
        batchSyncLogs: batchSyncLogs.length,
        verifiedFunds: verifiedCount,
      }
    },
    tables: {
      amcs,
      mutualFunds,
      securities,
      fundHoldings,
      batchSyncLogs,
    }
  };

  const jsonBackupPath = path.join(backupDir, 'task12_pre_fix_backup.json');
  fs.writeFileSync(jsonBackupPath, JSON.stringify(backupData, null, 2), 'utf-8');
  const jsonStat = fs.statSync(jsonBackupPath);
  console.log(`  ✓ JSON Backup saved to: ${jsonBackupPath} (${jsonStat.size.toLocaleString()} bytes)`);

  const sqlBackupPath = path.join(backupDir, 'task12_pre_fix_backup.sql');
  const pgDumpPath = '"C:\\Program Files\\PostgreSQL\\18\\bin\\pg_dump.exe"';
  const dumpCmd = `${pgDumpPath} -U postgres -h localhost -p 5432 -d mf_tracker_v2 -f "${sqlBackupPath}"`;
  
  try {
    process.env.PGPASSWORD="<admin_password>";
    execSync(dumpCmd, { stdio: 'inherit', env: process.env });
    const sqlStat = fs.statSync(sqlBackupPath);
    console.log(`  ✓ SQL Backup saved to: ${sqlBackupPath} (${sqlStat.size.toLocaleString()} bytes)`);
  } catch (err) {
    console.warn(`  ⚠ pg_dump warning: ${err.message}. Proceeding with JSON backup.`);
  }

  // Step 3: Extract Exact Source Percentages from Sheet GF
  console.log('\n[Step 3/5] Extracting Source Percentages from Sheet GF...');
  const wb = xlsx.readFile(filePath);
  const ws = wb.Sheets['GF'];
  const rawRows = xlsx.utils.sheet_to_json(ws, { header: 1 });

  const sourceMap = new Map();
  const unrepresentedRows = [];

  for (let r = 6; r <= 120; r++) {
    const row = rawRows[r];
    if (!row || row.length === 0) continue;
    const col0 = row[0] != null ? String(row[0]).trim() : '';
    const col1 = row[1] != null ? String(row[1]).trim() : '';
    const col2 = row[2] != null ? String(row[2]).trim() : '';
    const col3 = row[3] != null ? String(row[3]).trim() : '';
    const qty = row[4];
    const mvalLacs = row[5];
    const pctDec = row[6];

    const rowDesc = [col0, col1, col2, col3].join(' ').toLowerCase();
    if (rowDesc.includes('subtotal') || rowDesc.includes('total') || rowDesc.includes('grand total')) {
      continue;
    }

    if (typeof pctDec === 'number' || typeof mvalLacs === 'number') {
      const isin = col1.startsWith('IN') ? col1 : (col2.startsWith('IN') ? col2 : '');
      const name = col2 || col1 || col0;
      const key = isin || (name === 'Triparty Repo' ? 'SYN-RBI-REV-REPO' : name);
      const pctRaw = typeof pctDec === 'number' ? pctDec * 100 : 0;

      // If it's one of the 101 holdings
      if (isin || name === 'Triparty Repo') {
        sourceMap.set(key, {
          rowIdx: r,
          isin: isin || 'SYN-RBI-REV-REPO',
          name,
          qty,
          mvalLacs,
          pctDec,
          pctRaw
        });
      } else {
        unrepresentedRows.push({
          rowIdx: r,
          name,
          mvalLacs,
          pctDec,
          pctRaw
        });
      }
    } else if (col2 && col2.includes('Globsyn')) {
      unrepresentedRows.push({
        rowIdx: r,
        name: col2,
        mvalLacs: 0,
        pctDec: 0,
        pctRaw: 0,
        note: 'Unlisted equity with 0 market value'
      });
    }
  }

  console.log(`  Source mapped holdings: ${sourceMap.size} (Expected: 101)`);
  console.log(`  Source unrepresented rows: ${unrepresentedRows.length}`);
  unrepresentedRows.forEach(u => {
    console.log(`    - Row ${u.rowIdx}: "${u.name}" | MVal: ${u.mvalLacs} Lacs | Pct: ${u.pctRaw}% ${u.note ? '(' + u.note + ')' : ''}`);
  });

  // Step 4: Atomic Update of percentageOfNav for Scheme 118668
  console.log('\n[Step 4/5] Executing Atomic Transaction to Update percentageOfNav...');
  const updateResults = [];
  const startTime = Date.now();

  await prisma.$transaction(async (tx) => {
    for (const h of fundBefore.holdings) {
      const isin = h.security.isin;
      const src = sourceMap.get(isin);
      if (!src) {
        throw new Error(`Holding ${h.id} (${isin}) not found in source mapping!`);
      }

      // Update only percentageOfNav
      const updatedHolding = await tx.fundHolding.update({
        where: { id: h.id },
        data: {
          percentageOfNav: src.pctRaw
        }
      });

      updateResults.push({
        id: h.id,
        isin,
        name: h.security.name,
        oldPct: parseFloat(h.percentageOfNav),
        newPct: src.pctRaw,
        delta: src.pctRaw - parseFloat(h.percentageOfNav)
      });
    }

    // Record BatchSyncLog entry for this percentage correction
    await tx.batchSyncLog.create({
      data: {
        mutualFundId: fundBefore.id,
        portfolioMonth: new Date('2026-09-30T00:00:00.000Z'),
        syncType: 'PERCENTAGE_RECONCILIATION',
        status: 'SUCCESS',
        recordsProcessed: updateResults.length,
        source: 'Official AMC Monthly Disclosure - NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls (Sheet: GF)',
        executionTimeMs: Date.now() - startTime,
        startedAt: new Date(startTime),
        completedAt: new Date()
      }
    });
  }, {
    timeout: 30000
  });

  console.log(`  ✓ Successfully updated percentageOfNav for all ${updateResults.length} holdings!`);

  // Step 5: Post-Correction Verification
  console.log('\n[Step 5/5] Running Post-Correction Verification...');
  const fundAfter = await prisma.mutualFund.findUnique({
    where: { schemeCode: '118668' },
    include: {
      holdings: {
        include: { security: true },
        orderBy: { id: 'asc' }
      }
    }
  });

  let postSumPct = 0;
  let postSumMvalInr = 0;
  fundAfter.holdings.forEach(h => {
    postSumPct += parseFloat(h.percentageOfNav);
    postSumMvalInr += parseFloat(h.marketValueInInr);
  });

  const postTotalFunds = await prisma.mutualFund.count();
  const postTotalHoldings = await prisma.fundHolding.count();
  const postTotalSecurities = await prisma.security.count();
  const postTotalSyncLogs = await prisma.batchSyncLog.count();

  console.log(`\nPost-Correction Verification Results:`);
  console.log(`  - Scheme 118668 Holding Count: ${fundAfter.holdings.length} (Expected: 101)`);
  console.log(`  - Scheme 118668 New Percentage Sum: ${postSumPct.toFixed(4)}% (Expected: 99.9700%)`);
  console.log(`  - Scheme 118668 Total Market Value: ₹${(postSumMvalInr / 10000000).toFixed(2)} Cr (Unchanged)`);
  console.log(`  - Total Funds in DB: ${postTotalFunds} (Expected: 14430, Unchanged)`);
  console.log(`  - Total Holdings in DB: ${postTotalHoldings} (Expected: 1210, Unchanged)`);
  console.log(`  - Total Securities in DB: ${postTotalSecurities} (Expected: 640, Unchanged)`);
  console.log(`  - Total Batch Sync Logs: ${postTotalSyncLogs} (Expected: 42, +1 reconciliation log)`);

  if (Math.abs(postSumPct - 99.97) > 0.0001) {
    throw new Error(`Percentage verification failed! Sum is ${postSumPct.toFixed(4)}%, expected 99.9700%`);
  }
  if (postTotalHoldings !== 1210) {
    throw new Error(`Total holdings changed! Expected 1210, got ${postTotalHoldings}`);
  }

  console.log('\n TASK 12 PERCENTAGE CORRECTION COMPLETED SUCCESSFULLY!');
}

main()
  .catch(err => {
    console.error('Fatal error during Task 12 execution:', err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
