const { PrismaClient } = require('@prisma/client');
const fs = require('fs');
const path = require('path');

const prisma = new PrismaClient();

async function backup() {
  console.log('Taking full snapshot backup of verified funds and holdings in mf_tracker_v2...');
  
  const verifiedFunds = await prisma.mutualFund.findMany({
    where: { portfolioStatus: 'PORTFOLIO_VERIFIED' },
    include: {
      holdings: true,
      amc: true,
    }
  });

  const allAmcs = await prisma.amc.findMany();
  const syncLogs = await prisma.batchSyncLog.findMany();

  const backupData = {
    timestamp: new Date().toISOString(),
    totalVerifiedFunds: verifiedFunds.length,
    totalHoldings: verifiedFunds.reduce((acc, f) => acc + f.holdings.length, 0),
    allAmcsCount: allAmcs.length,
    syncLogsCount: syncLogs.length,
    funds: verifiedFunds,
  };

  const backupPath = path.resolve(__dirname, '../data/backups/coverage_fix_pre_backup.json');
  fs.writeFileSync(backupPath, JSON.stringify(backupData, null, 2), 'utf8');

  console.log(`Backup written to ${backupPath}`);
  console.log(`Verified Funds Backed Up: ${backupData.totalVerifiedFunds}`);
  console.log(`Verified Holdings Backed Up: ${backupData.totalHoldings}`);

  await prisma.$disconnect();
}

backup().catch(console.error);
