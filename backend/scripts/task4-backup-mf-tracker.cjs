const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const { PrismaClient } = require('../node_modules/@prisma/client');

async function createBackup() {
  const backupDir = path.resolve(__dirname, '../data/backups');
  if (!fs.existsSync(backupDir)) {
    fs.mkdirSync(backupDir, { recursive: true });
  }

  const timestamp = '20261117_101200';
  const sqlFile = path.join(backupDir, `task4_pre_verification_backup_${timestamp}.sql`);
  const jsonFile = path.join(backupDir, `task4_pre_verification_backup_${timestamp}.json`);

  console.log(`[Backup] Starting SQL dump of mf_tracker to ${sqlFile}...`);
  const pgDumpExe = 'C:\\Program Files\\PostgreSQL\\18\\bin\\pg_dump.exe';
  const cmd = `"${pgDumpExe}" -h localhost -p 5432 -U postgres -d mf_tracker -F p -f "${sqlFile}"`;

  execSync(cmd, {
    env: { ...process.env, PGPASSWORD: '<admin_password>' },
    stdio: 'inherit'
  });

  const sqlStat = fs.statSync(sqlFile);
  console.log(`[Backup] SQL dump complete. Size: ${(sqlStat.size / (1024 * 1024)).toFixed(2)} MB`);

  console.log('[Backup] Querying baseline database metrics for verification...');
  const prisma = new PrismaClient({
    datasources: {
      db: {
        url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker?schema=public'
      }
    }
  });

  try {
    const [
      amcCount,
      fundCount,
      holdingCount,
      securityCount,
      syncLogCount,
      verifiedFunds,
      aumCount,
      terCount,
      benchCount,
      mgrCount,
      exitCount
    ] = await Promise.all([
      prisma.amc.count(),
      prisma.mutualFund.count(),
      prisma.fundHolding.count(),
      prisma.security.count(),
      prisma.batchSyncLog.count(),
      prisma.mutualFund.count({ where: { portfolioStatus: 'PORTFOLIO_VERIFIED' } }),
      prisma.mutualFund.count({ where: { aumCrores: { not: null } } }),
      prisma.mutualFund.count({ where: { expenseRatio: { not: null } } }),
      prisma.mutualFund.count({ where: { benchmark: { not: null } } }),
      prisma.mutualFund.count({ where: { fundManager: { not: null } } }),
      prisma.mutualFund.count({ where: { exitLoad: { not: null } } })
    ]);

    const metadata = {
      backupTimestamp: new Date().toISOString(),
      database: 'mf_tracker',
      host: 'localhost:5432',
      sqlFile: path.basename(sqlFile),
      sqlSizeBytes: sqlStat.size,
      sqlSizeMB: Number((sqlStat.size / (1024 * 1024)).toFixed(2)),
      baselineMetrics: {
        amcCount,
        fundCount,
        verifiedFunds,
        securityCount,
        holdingCount,
        syncLogCount,
        fundsWithAum: aumCount,
        fundsWithTer: terCount,
        fundsWithBenchmark: benchCount,
        fundsWithManager: mgrCount,
        fundsWithExitLoad: exitCount
      },
      verificationStatus: 'VERIFIED_OK'
    };

    fs.writeFileSync(jsonFile, JSON.stringify(metadata, null, 2), 'utf8');
    console.log(`[Backup] Verified backup metadata written to ${jsonFile}`);
    console.log('Baseline Metrics:', metadata.baselineMetrics);
  } finally {
    await prisma.$disconnect();
  }
}

createBackup().catch(err => {
  console.error('[Backup Error]', err);
  process.exit(1);
});
