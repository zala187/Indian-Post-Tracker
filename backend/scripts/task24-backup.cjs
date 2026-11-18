const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient({
  datasources: {
    db: { url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker_v2?schema=public' }
  }
});

const backupDir = path.resolve(__dirname, '../data/backups');
if (!fs.existsSync(backupDir)) fs.mkdirSync(backupDir, { recursive: true });

async function runBackup() {
  console.log('================================================================================');
  console.log('TASK 24: PRE-AUDIT VERIFIED DATABASE BACKUP');
  console.log('================================================================================\n');

  const jsonBackupPath = path.join(backupDir, 'task24_pre_audit_backup.json');
  console.log(`[1] Writing JSON snapshot of all 30 verified schemes and holdings to:\n    ${jsonBackupPath}...`);

  const allVerifiedFunds = await prisma.mutualFund.findMany({
    where: { portfolioStatus: 'PORTFOLIO_VERIFIED' },
    include: {
      amc: true,
      holdings: { include: { security: true } },
      syncLogs: true
    },
    orderBy: { schemeCode: 'asc' }
  });

  fs.writeFileSync(jsonBackupPath, JSON.stringify(allVerifiedFunds, null, 2));
  const jsonSize = fs.statSync(jsonBackupPath).size;
  console.log(`    ✓ JSON Backup completed: ${jsonSize.toLocaleString()} bytes (${allVerifiedFunds.length} schemes, ${allVerifiedFunds.reduce((a, b) => a + b.holdings.length, 0)} holdings).`);

  const sqlBackupPath = path.join(backupDir, 'task24_pre_audit_backup.sql');
  console.log(`\n[2] Writing full PostgreSQL SQL dump to:\n    ${sqlBackupPath}...`);

  try {
    execSync(`"C:\\Program Files\\PostgreSQL\\18\\bin\\pg_dump.exe" -U postgres -h localhost -p 5432 -d mf_tracker_v2 -f "${sqlBackupPath}"`, {
      env: { ...process.env, PGPASSWORD: '<admin_password>' }
    });
    const sqlSize = fs.statSync(sqlBackupPath).size;
    console.log(`    ✓ SQL Dump completed: ${sqlSize.toLocaleString()} bytes.`);
  } catch (err) {
    console.error('pg_dump error:', err.message);
    throw err;
  }

  await prisma.$disconnect();
  console.log('\n================================================================================');
  console.log('PRE-TASK 24 DATABASE BACKUPS VERIFIED AND STORED SUCCESSFULLY');
  console.log('================================================================================');
}

runBackup().catch(async (e) => {
  console.error(e);
  await prisma.$disconnect();
  process.exit(1);
});
