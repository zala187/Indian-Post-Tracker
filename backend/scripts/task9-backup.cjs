const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const { PrismaClient } = require('../node_modules/@prisma/client');

const prisma = new PrismaClient({
  datasources: { db: { url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker_v2?schema=public' } }
});

async function main() {
  console.log('='.repeat(70));
  console.log('TASK 9 PRE-IMPORT BACKUP & DATABASE STATE CHECK');
  console.log('='.repeat(70));

  // 1. Check existing counts
  const totalFunds = await prisma.mutualFund.count();
  const totalAmcs = await prisma.amc.count();
  const totalSecurities = await prisma.security.count();
  const totalHoldings = await prisma.fundHolding.count();
  const totalSyncLogs = await prisma.batchSyncLog.count();

  console.log('\n[1] Current Database Master Counts (mf_tracker_v2):');
  console.log(`  - Total Funds: ${totalFunds}`);
  console.log(`  - Total AMCs: ${totalAmcs}`);
  console.log(`  - Total Securities: ${totalSecurities}`);
  console.log(`  - Total Holdings: ${totalHoldings}`);
  console.log(`  - Total Sync Logs: ${totalSyncLogs}`);

  // 2. Verify existing 5 live schemes
  const existingCodes = ['122639', '118668', '118989', '119598', '119018'];
  const existingSchemes = await prisma.mutualFund.findMany({
    where: { schemeCode: { in: existingCodes } },
    include: { _count: { select: { holdings: true } } }
  });

  console.log('\n[2] Existing 5 Verified Live Schemes:');
  const expectedCounts = {
    '122639': 102,
    '118668': 101,
    '118989': 81,
    '119598': 59,
    '119018': 49
  };

  let sumExistingHoldings = 0;
  for (const s of existingSchemes) {
    const exp = expectedCounts[s.schemeCode];
    console.log(`  - [${s.schemeCode}] ${s.schemeName}: ${s._count.holdings} holdings (Expected: ${exp})`);
    if (s._count.holdings !== exp) {
      throw new Error(`Integrity check failed: Scheme ${s.schemeCode} has ${s._count.holdings} holdings, expected ${exp}`);
    }
    sumExistingHoldings += s._count.holdings;
  }
  console.log(`  Total Existing Holdings: ${sumExistingHoldings} (Expected: 392)`);

  // 3. Verify Target 5 Schemes Before Ingestion
  const targetCodes = ['143269', '147481', '148958', '119727', '119721'];
  const targetSchemes = await prisma.mutualFund.findMany({
    where: { schemeCode: { in: targetCodes } },
    include: { amc: true, _count: { select: { holdings: true } } }
  });

  console.log('\n[3] Target 5 Schemes To Be Ingested:');
  if (targetSchemes.length !== 5) {
    throw new Error(`Expected all 5 target schemes in database, found ${targetSchemes.length}`);
  }

  for (const t of targetSchemes) {
    console.log(`  - [${t.schemeCode}] ${t.schemeName} | Plan: ${t.planType} | Option: ${t.optionType} | ISIN: ${t.isin} | Holdings: ${t._count.holdings} | Status: ${t.portfolioStatus}`);
    if (t._count.holdings !== 0) {
      console.warn(`  WARNING: Scheme ${t.schemeCode} already has ${t._count.holdings} holdings!`);
    }
  }

  // 4. Export JSON backup
  console.log('\n[4] Creating Restorable JSON Database Backup...');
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
      task: 'TASK_9_PRE_IMPORT',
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

  const jsonBackupPath = path.join(backupDir, 'task9_pre_import_backup.json');
  fs.writeFileSync(jsonBackupPath, JSON.stringify(backupData, null, 2), 'utf-8');
  const jsonStat = fs.statSync(jsonBackupPath);
  console.log(`  ✓ JSON Backup saved to: ${jsonBackupPath} (${jsonStat.size.toLocaleString()} bytes)`);

  // 5. Export SQL backup via pg_dump
  console.log('\n[5] Creating Restorable SQL pg_dump Backup...');
  const sqlBackupPath = path.join(backupDir, 'task9_pre_import_backup.sql');
  const pgDumpPath = '"C:\\Program Files\\PostgreSQL\\18\\bin\\pg_dump.exe"';
  const dumpCmd = `${pgDumpPath} -U postgres -h localhost -p 5432 -d mf_tracker_v2 -f "${sqlBackupPath}"`;
  
  try {
    process.env.PGPASSWORD="<admin_password>";
    execSync(dumpCmd, { stdio: 'inherit', env: process.env });
    const sqlStat = fs.statSync(sqlBackupPath);
    console.log(`  ✓ SQL Backup saved to: ${sqlBackupPath} (${sqlStat.size.toLocaleString()} bytes)`);
  } catch (err) {
    console.warn(`  ⚠ pg_dump failed: ${err.message}. Proceeding with JSON backup.`);
  }

  console.log('\n Pre-import backup & state check completed successfully!');
}

main()
  .catch(err => {
    console.error('Fatal error during backup:', err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
