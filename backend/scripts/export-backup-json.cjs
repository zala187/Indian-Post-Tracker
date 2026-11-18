const fs = require('fs');
const path = require('path');
const { PrismaClient } = require('../node_modules/@prisma/client');

const prisma = new PrismaClient({
  datasources: { db: { url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker_v2?schema=public' } }
});

async function exportJsonBackup() {
  const amcs = await prisma.amc.findMany();
  const mutualFunds = await prisma.mutualFund.findMany();
  const securities = await prisma.security.findMany();
  const fundHoldings = await prisma.fundHolding.findMany();
  const batchSyncLogs = await prisma.batchSyncLog.findMany();

  const backupData = {
    metadata: {
      database: 'mf_tracker_v2',
      exportedAt: new Date().toISOString(),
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

  const outputPath = path.resolve(__dirname, '../data/backups/mf_tracker_v2_pre_cleanup_backup.json');
  fs.writeFileSync(outputPath, JSON.stringify(backupData, null, 2), 'utf-8');
  console.log(`JSON Backup saved to: ${outputPath} (${fs.statSync(outputPath).size} bytes)`);
  console.log('Record counts:', backupData.metadata.counts);

  await prisma.$disconnect();
}

exportJsonBackup().catch(console.error);
