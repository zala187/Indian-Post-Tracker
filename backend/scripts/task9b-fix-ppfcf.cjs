// Task 9B: Parag Parikh Flexi Cap Fund (122639) Percentage Precision Fix
// Backs up database, then updates only percentageOfNav for the 102 holdings in an atomic transaction.
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const { PrismaClient } = require('../node_modules/@prisma/client');

const prisma = new PrismaClient({
  datasources: { db: { url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker_v2?schema=public' } }
});

const baseDisclosuresDir = path.resolve(__dirname, '../data/verified-disclosures');

async function main() {
  console.log('='.repeat(80));
  console.log('TASK 9B: PPFAS FLEXI CAP FUND (122639) PERCENTAGE PRECISION FIX');
  console.log('='.repeat(80));

  const { parseDisclosureWorkbook } = await import('../src/scraper/excelParser.js');

  // STEP 1: Pre-Fix State Capture & Verification
  console.log('\n[Step 1/4] Capturing Pre-Fix State & Validating Invariants...');

  const preTotalFunds = await prisma.mutualFund.count();
  const preTotalSecurities = await prisma.security.count();
  const preTotalHoldings = await prisma.fundHolding.count();
  const preTotalLogs = await prisma.batchSyncLog.count();
  const preVerifiedCount = await prisma.mutualFund.count({ where: { portfolioStatus: 'PORTFOLIO_VERIFIED' } });

  console.log(`  - Total Funds: ${preTotalFunds} (Expected: 14,430)`);
  console.log(`  - Total Securities: ${preTotalSecurities} (Expected: 426)`);
  console.log(`  - Total Holdings: ${preTotalHoldings} (Expected: 687)`);
  console.log(`  - Total Sync Logs: ${preTotalLogs} (Expected: 35)`);
  console.log(`  - Portfolio Verified Schemes: ${preVerifiedCount} (Expected: 10)`);

  if (preTotalFunds !== 14430 || preTotalHoldings !== 687 || preVerifiedCount !== 10) {
    throw new Error('Pre-condition failed: Database master counts mismatch!');
  }

  const fund122639 = await prisma.mutualFund.findUnique({
    where: { schemeCode: '122639' },
    include: {
      holdings: {
        include: { security: true },
        orderBy: { id: 'asc' }
      }
    }
  });

  if (!fund122639 || fund122639.holdings.length !== 102) {
    throw new Error(`Expected Scheme 122639 to have exactly 102 holdings, found ${fund122639 ? fund122639.holdings.length : 0}`);
  }

  const preHoldingIds = fund122639.holdings.map(h => h.id);
  const preSumPct = fund122639.holdings.reduce((s, h) => s + parseFloat(h.percentageOfNav), 0);
  const preSumVal = fund122639.holdings.reduce((s, h) => s + parseFloat(h.marketValueInInr), 0);
  console.log(`  - Scheme 122639 Pre-Fix Stored % Sum: ${preSumPct.toFixed(4)}% (Expected: 100.3000%)`);
  console.log(`  - Scheme 122639 Pre-Fix Market Value: ₹${(preSumVal / 1e7).toFixed(2)} Cr`);

  // STEP 2: Create Restorable Backups
  console.log('\n[Step 2/4] Creating Dedicated Restorable Backups...');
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
      task: 'TASK_9B_PRE_FIX',
      counts: {
        amcs: amcs.length,
        mutualFunds: mutualFunds.length,
        securities: securities.length,
        fundHoldings: fundHoldings.length,
        batchSyncLogs: batchSyncLogs.length,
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

  const jsonBackupPath = path.join(backupDir, 'task9b_pre_fix_backup.json');
  fs.writeFileSync(jsonBackupPath, JSON.stringify(backupData, null, 2), 'utf-8');
  console.log(`  ✓ JSON Backup saved: ${jsonBackupPath} (${fs.statSync(jsonBackupPath).size.toLocaleString()} bytes)`);

  const sqlBackupPath = path.join(backupDir, 'task9b_pre_fix_backup.sql');
  const pgDumpPath = '"C:\\Program Files\\PostgreSQL\\18\\bin\\pg_dump.exe"';
  const dumpCmd = `${pgDumpPath} -U postgres -h localhost -p 5432 -d mf_tracker_v2 -f "${sqlBackupPath}"`;
  try {
    process.env.PGPASSWORD="<admin_password>";
    execSync(dumpCmd, { stdio: 'inherit', env: process.env });
    console.log(`  ✓ SQL Backup saved: ${sqlBackupPath} (${fs.statSync(sqlBackupPath).size.toLocaleString()} bytes)`);
  } catch (err) {
    console.warn(`  ⚠ pg_dump warning: ${err.message}`);
  }

  // STEP 3: Parse Authentic Workbook with Fixed Parser & Execute Atomic Update
  console.log('\n[Step 3/4] Parsing Authentic Workbook & Executing In-Place Percentage Corrections...');
  const ppfcfPath = path.join(baseDisclosuresDir, 'PPFCF_PPFAS_Monthly_Portfolio_Report_September_30_2026.xlsx');
  const parsed = parseDisclosureWorkbook(ppfcfPath, {
    sheetName: 'PPFCF',
    defaultPortfolioMonth: '2026-09-30'
  });

  console.log(`  ✓ Extracted ${parsed.holdings.length} holdings from sheet PPFCF.`);
  const parsedSumPct = parsed.holdings.reduce((s, h) => s + h.percentageOfNav, 0);
  console.log(`  ✓ Parsed Source % Sum: ${parsedSumPct.toFixed(4)}%`);

  if (parsed.holdings.length !== 102) {
    throw new Error(`Expected exactly 102 holdings from PPFCF workbook, got ${parsed.holdings.length}`);
  }
  if (Math.abs(parsedSumPct - 100) > 0.001) {
    throw new Error(`Expected parsed sum to be exactly 100.000%, got ${parsedSumPct}%`);
  }

  // Create ISIN lookup map
  const parsedMap = new Map();
  parsed.holdings.forEach(h => parsedMap.set(h.isin, h));

  // Verify all 102 DB holdings exist in parsed map
  for (const dbH of fund122639.holdings) {
    const isin = dbH.security.isin;
    if (!parsedMap.has(isin)) {
      throw new Error(`Database holding ISIN ${isin} (${dbH.security.name}) not found in parsed workbook!`);
    }
  }

  // Execute atomic update
  const startTime = Date.now();
  await prisma.$transaction(async (tx) => {
    let updatedCount = 0;

    for (const dbH of fund122639.holdings) {
      const isin = dbH.security.isin;
      const parsedItem = parsedMap.get(isin);

      // Verify quantities and market values match before updating percentage
      const dbVal = parseFloat(dbH.marketValueInInr);
      const srcVal = parsedItem.marketValueInInr;
      if (Math.abs(dbVal - srcVal) > 1) {
        throw new Error(`Market value mismatch for ${isin}: DB=${dbVal}, Src=${srcVal}`);
      }

      await tx.fundHolding.update({
        where: { id: dbH.id },
        data: {
          percentageOfNav: parsedItem.percentageOfNav
        }
      });
      updatedCount++;
    }

    console.log(`  ✓ Updated percentageOfNav for all ${updatedCount} holdings in Scheme 122639.`);

    // Audit log
    const newLog = await tx.batchSyncLog.create({
      data: {
        mutualFundId: fund122639.id,
        portfolioMonth: new Date('2026-09-30T00:00:00.000Z'),
        syncType: 'DATA_INTEGRITY_FIX',
        status: 'SUCCESS',
        recordsProcessed: updatedCount,
        source: 'TASK_9B_PPFAS_FLEXICAP_PERCENTAGE_PRECISION_FIX',
        executionTimeMs: Date.now() - startTime,
        startedAt: new Date(startTime),
        completedAt: new Date()
      }
    });
    console.log(`  ✓ Created audit log ID ${newLog.id} in batch_sync_logs.`);
  });

  // STEP 4: Post-Fix Validation
  console.log('\n[Step 4/4] Post-Fix Integrity Validation...');

  const postFund122639 = await prisma.mutualFund.findUnique({
    where: { schemeCode: '122639' },
    include: {
      holdings: {
        include: { security: true },
        orderBy: { id: 'asc' }
      }
    }
  });

  const postHoldingIds = postFund122639.holdings.map(h => h.id);
  const postSumPct = postFund122639.holdings.reduce((s, h) => s + parseFloat(h.percentageOfNav), 0);
  const postSumVal = postFund122639.holdings.reduce((s, h) => s + parseFloat(h.marketValueInInr), 0);

  // Validate holding IDs strictly unchanged
  let idMatches = 0;
  for (let i = 0; i < preHoldingIds.length; i++) {
    if (preHoldingIds[i] === postHoldingIds[i]) idMatches++;
  }
  console.log(`  - Preserved Holding IDs: ${idMatches} / ${preHoldingIds.length} (100% Intact)`);
  if (idMatches !== 102) throw new Error('Holding IDs changed during update!');

  console.log(`  - Scheme 122639 New Stored % Sum: ${postSumPct.toFixed(4)}% (Expected: 100.0000%)`);
  console.log(`  - Scheme 122639 Market Value: ₹${(postSumVal / 1e7).toFixed(2)} Cr (Expected: ₹145070.50 Cr)`);

  const postTotalFunds = await prisma.mutualFund.count();
  const postTotalSecurities = await prisma.security.count();
  const postTotalHoldings = await prisma.fundHolding.count();
  const postTotalLogs = await prisma.batchSyncLog.count();
  const postVerifiedCount = await prisma.mutualFund.count({ where: { portfolioStatus: 'PORTFOLIO_VERIFIED' } });

  console.log(`  - Total Mutual Funds in DB: ${postTotalFunds} (Expected: 14,430)`);
  console.log(`  - Total Securities in DB: ${postTotalSecurities} (Expected: 426)`);
  console.log(`  - Total Holdings in DB: ${postTotalHoldings} (Expected: 687)`);
  console.log(`  - Total Sync Logs in DB: ${postTotalLogs} (Expected: 36)`);
  console.log(`  - Portfolio Verified Schemes: ${postVerifiedCount} (Expected: 10)`);

  if (postTotalFunds !== 14430 || postTotalHoldings !== 687 || postVerifiedCount !== 10) {
    throw new Error('Post-fix database count mismatch!');
  }

  console.log('\n Task 9B Flexi Cap precision fix completed successfully with 100% integrity!');
}

main()
  .catch(err => {
    console.error('Fatal error during Task 9B fix:', err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
