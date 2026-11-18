const { PrismaClient } = require('@prisma/client');
const fs = require('fs');
const path = require('path');

const prisma = new PrismaClient();

async function createBackup() {
  console.log('--- CREATING TARGETED BACKUP FOR TASK 5 RETRY ---');
  const backupDir = path.resolve(__dirname, '../data/backups');
  if (!fs.existsSync(backupDir)) {
    fs.mkdirSync(backupDir, { recursive: true });
  }

  const targetFundIds = [1693, 3960, 6723];
  const targetSchemeCodes = ['148474', '152771', '154706'];

  const [funds, holdings, logs, totalFundsCount, verifiedFundsCount, totalHoldingsCount, totalSecuritiesCount] = await Promise.all([
    prisma.mutualFund.findMany({ where: { id: { in: targetFundIds } } }),
    prisma.fundHolding.findMany({ where: { mutualFundId: { in: targetFundIds } } }),
    prisma.batchSyncLog.findMany({ where: { mutualFundId: { in: targetFundIds } } }),
    prisma.mutualFund.count(),
    prisma.mutualFund.count({ where: { portfolioStatus: 'PORTFOLIO_VERIFIED' } }),
    prisma.fundHolding.count(),
    prisma.security.count()
  ]);

  const backupData = {
    timestamp: new Date().toISOString(),
    purpose: 'Task 5 Failed Fund Retry Pre-Import Backup',
    database: 'mf_tracker_v2',
    baselineMetrics: {
      totalFundsCount,
      verifiedFundsCount,
      totalHoldingsCount,
      totalSecuritiesCount
    },
    targetFunds: funds,
    targetHoldings: holdings,
    targetLogs: logs
  };

  const backupPath = path.join(backupDir, 'task5_retry_pre_import_backup.json');
  fs.writeFileSync(backupPath, JSON.stringify(backupData, null, 2), 'utf8');
  console.log(`Backup saved to: ${backupPath}`);
  console.log('Baseline metrics:', backupData.baselineMetrics);
  console.log(`Target funds count: ${funds.length}, existing holdings: ${holdings.length}`);
}

createBackup().catch(console.error).finally(() => prisma.$disconnect());
