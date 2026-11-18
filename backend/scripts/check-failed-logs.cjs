const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const failedLogs = await prisma.batchSyncLog.findMany({
    where: { syncType: 'RETRY', status: 'FAILED' },
    orderBy: { startedAt: 'desc' },
    take: 10
  });

  console.log(`Found ${failedLogs.length} retry failure logs:`);
  for (const log of failedLogs) {
    console.log(`- Log ID: ${log.id} | Month: ${log.portfolioMonth ? log.portfolioMonth.toISOString().slice(0, 10) : 'N/A'} | Source: ${log.source} | Error: ${log.errorMessage}`);
  }
}

main().catch(console.error).finally(() => prisma.$disconnect());
