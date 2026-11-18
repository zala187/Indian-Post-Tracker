const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const { PrismaClient } = require('../node_modules/@prisma/client');

async function backup() {
  const backupDir = path.resolve(__dirname, '../data/backups');
  if (!fs.existsSync(backupDir)) {
    fs.mkdirSync(backupDir, { recursive: true });
  }

  const timestamp = '20261114_194500';
  const sqlFile = path.join(backupDir, `task24_pre_expansion_backup_${timestamp}.sql`);
  const jsonFile = path.join(backupDir, `task24_pre_expansion_backup_${timestamp}.json`);

  console.log(`Starting SQL dump to ${sqlFile}...`);
  const pgDumpExe = 'C:\\Program Files\\PostgreSQL\\18\\bin\\pg_dump.exe';
  const cmd = `"${pgDumpExe}" -h localhost -p 5432 -U postgres -d mf_tracker_v2 -F p -f "${sqlFile}"`;
  
  execSync(cmd, {
    env: { ...process.env, PGPASSWORD: '<admin_password>' },
    stdio: 'inherit'
  });

  const sqlStat = fs.statSync(sqlFile);
  console.log(`SQL dump complete. Size: ${(sqlStat.size / (1024 * 1024)).toFixed(2)} MB`);

  console.log('Generating JSON snapshot metadata...');
  const prisma = new PrismaClient();
  try {
    const amcCount = await prisma.amc.count();
    const fundCount = await prisma.mutualFund.count();
    const holdingCount = await prisma.fundHolding.count();
    const securityCount = await prisma.security.count();
    const syncLogCount = await prisma.batchSyncLog.count();

    const verifiedFunds = await prisma.mutualFund.count({
      where: {
        holdings: { some: {} }
      }
    });

    const metadata = {
      backupTimestamp: new Date().toISOString(),
      database: 'mf_tracker_v2',
      sqlFile: path.basename(sqlFile),
      sqlSizeBytes: sqlStat.size,
      baselineMetrics: {
        amcCount,
        fundCount,
        holdingCount,
        securityCount,
        syncLogCount,
        verifiedFunds
      }
    };

    fs.writeFileSync(jsonFile, JSON.stringify(metadata, null, 2));
    console.log(`JSON snapshot written to ${jsonFile}:`);
    console.log(JSON.stringify(metadata, null, 2));
  } finally {
    await prisma.$disconnect();
  }
}

backup().catch(err => {
  console.error('Backup failed:', err);
  process.exit(1);
});
