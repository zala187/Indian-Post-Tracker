const { PrismaClient } = require('../node_modules/@prisma/client');
const prisma = new PrismaClient({
  datasources: {
    db: { url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker_v2?schema=public' }
  }
});

async function verifyLogs() {
  const logs = await prisma.batchSyncLog.findMany({
    orderBy: { id: 'desc' },
    take: 4,
    include: { mutualFund: true }
  });

  console.log('--- Recent Batch Sync Logs in mf_tracker_v2 ---');
  for (const log of logs) {
    console.log(`Log ID: ${log.id}`);
    console.log(`  Scheme: ${log.mutualFund ? `${log.mutualFund.schemeName} (${log.mutualFund.schemeCode})` : 'N/A'}`);
    console.log(`  Sync Type: ${log.syncType} | Status: ${log.status} | Records: ${log.recordsProcessed}`);
    console.log(`  Portfolio Month: ${log.portfolioMonth ? log.portfolioMonth.toISOString().slice(0, 10) : 'N/A'}`);
    console.log(`  Source: ${log.source}`);
    console.log(`  Error Message: ${log.errorMessage || 'None'}`);
    console.log(`  Completed At: ${log.completedAt}`);
    console.log('--------------------------------------------------');
  }

  await prisma.$disconnect();
}

verifyLogs().catch(console.error);
