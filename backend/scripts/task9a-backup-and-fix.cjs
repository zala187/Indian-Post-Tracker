// Task 9A: Import Reconciliation & Data Integrity Fix
// Creates restorable pre-fix backup and executes evidence-backed corrections inside an atomic transaction.
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const { PrismaClient } = require('../node_modules/@prisma/client');

const prisma = new PrismaClient({
  datasources: { db: { url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker_v2?schema=public' } }
});

const baseDisclosuresDir = path.resolve(__dirname, '../data/verified-disclosures');

async function main() {
  console.log('='.repeat(75));
  console.log('TASK 9A — IMPORT RECONCILIATION & DATA INTEGRITY FIX');
  console.log('='.repeat(75));

  // Dynamic import of fixed excelParser
  const { parseDisclosureWorkbook } = await import('../src/scraper/excelParser.js');

  // STEP 1: Pre-Fix Backup
  console.log('\n[Step 1/3] Creating Restorable Pre-Fix Database Backup...');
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
      task: 'TASK_9A_PRE_FIX',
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

  const jsonBackupPath = path.join(backupDir, 'task9a_pre_fix_backup.json');
  fs.writeFileSync(jsonBackupPath, JSON.stringify(backupData, null, 2), 'utf-8');
  console.log(`  ✓ JSON Backup saved: ${jsonBackupPath} (${fs.statSync(jsonBackupPath).size.toLocaleString()} bytes)`);

  const sqlBackupPath = path.join(backupDir, 'task9a_pre_fix_backup.sql');
  const pgDumpPath = '"C:\\Program Files\\PostgreSQL\\18\\bin\\pg_dump.exe"';
  const dumpCmd = `${pgDumpPath} -U postgres -h localhost -p 5432 -d mf_tracker_v2 -f "${sqlBackupPath}"`;
  try {
    process.env.PGPASSWORD="<admin_password>";
    execSync(dumpCmd, { stdio: 'inherit', env: process.env });
    console.log(`  ✓ SQL Backup saved: ${sqlBackupPath} (${fs.statSync(sqlBackupPath).size.toLocaleString()} bytes)`);
  } catch (err) {
    console.warn(`  ⚠ pg_dump warning: ${err.message}`);
  }

  // STEP 2: Execute Atomic Corrections
  console.log('\n[Step 2/3] Executing Evidenced Corrections in Atomic Transaction...');

  const ppfasFiles = [
    { code: '143269', file: 'PPLF_PPFAS_Monthly_Portfolio_Report_September_30_2026.xlsx', sheet: 'PPLF' },
    { code: '147481', file: 'PPTSF_PPFAS_Monthly_Portfolio_Report_September_30_2026.xlsx', sheet: 'PPTSF' },
    { code: '148958', file: 'PPCHF_PPFAS_Monthly_Portfolio_Report_September_30_2026.xlsx', sheet: 'PPCHF' },
  ];

  await prisma.$transaction(async (tx) => {
    // 2.1 Correct SYN-RBI-REV-REPO assetType from EQUITY to CASH_EQUIVALENT
    console.log('  -> Correcting SYN-RBI-REV-REPO assetType to CASH_EQUIVALENT...');
    const updatedSec = await tx.security.update({
      where: { isin: 'SYN-RBI-REV-REPO' },
      data: {
        assetType: 'CASH_EQUIVALENT',
        sector: 'Cash & Cash Equivalents'
      }
    });
    console.log(`     Updated Security [${updatedSec.isin}]: assetType = ${updatedSec.assetType}`);

    // 2.2 Update percentageOfNav for the 3 PPFAS schemes using fixed parser
    for (const item of ppfasFiles) {
      console.log(`  -> Correcting precision percentages for Scheme ${item.code} (${item.sheet})...`);
      const fund = await tx.mutualFund.findUnique({
        where: { schemeCode: item.code }
      });
      if (!fund) throw new Error(`Scheme ${item.code} not found!`);

      const filePath = path.join(baseDisclosuresDir, item.file);
      const parseResult = parseDisclosureWorkbook(filePath, {
        sheetName: item.sheet,
        defaultPortfolioMonth: '2026-09-30'
      });

      console.log(`     Extracted ${parseResult.holdings.length} holdings from ${item.file}`);
      let updatedCount = 0;

      for (const h of parseResult.holdings) {
        // Find existing holding by fundId and security isin
        const sec = await tx.security.findUnique({ where: { isin: h.isin } });
        if (!sec) throw new Error(`Security ${h.isin} not found for scheme ${item.code}!`);

        const holding = await tx.fundHolding.findUnique({
          where: {
            unique_fund_security_month: {
              mutualFundId: fund.id,
              securityId: sec.id,
              portfolioMonth: new Date('2026-09-30T00:00:00.000Z')
            }
          }
        });

        if (!holding) {
          throw new Error(`Holding for scheme ${item.code} / security ${h.isin} not found in DB!`);
        }

        await tx.fundHolding.update({
          where: { id: holding.id },
          data: {
            percentageOfNav: h.percentageOfNav
          }
        });
        updatedCount++;
      }
      console.log(`     Updated ${updatedCount} holdings for Scheme ${item.code} to exact source percentages.`);
    }

    // 2.3 Create audit entry in batch_sync_logs
    await tx.batchSyncLog.create({
      data: {
        portfolioMonth: new Date('2026-09-30T00:00:00.000Z'),
        syncType: 'DATA_INTEGRITY_FIX',
        status: 'SUCCESS',
        recordsProcessed: 175, // 1 security + 174 holdings
        source: 'TASK_9A_SYNTHETIC_SECURITY_AND_PPFAS_PERCENTAGE_PRECISION_FIX',
        executionTimeMs: 0,
        startedAt: new Date(),
        completedAt: new Date()
      }
    });
    console.log('  -> Recorded DATA_INTEGRITY_FIX log in batch_sync_logs.');
  });

  console.log('\n[Step 3/3] Corrections applied successfully!');
}

main()
  .catch(err => {
    console.error('Fatal error during Task 9A fix:', err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
