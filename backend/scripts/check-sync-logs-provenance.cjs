const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const funds = await prisma.mutualFund.findMany({
    where: { schemeCode: { in: ['154706', '152771', '148474'] } },
    include: {
      syncLogs: {
        orderBy: { startedAt: 'desc' }
      }
    }
  });

  console.log('=== SYNC LOGS PROVENANCE AUDIT FOR 3 RETRIED FUNDS ===');
  for (const f of funds) {
    console.log(`\nFund: ${f.schemeCode} - ${f.schemeName} (ID: ${f.id})`);
    console.log(`Portfolio Status: ${f.portfolioStatus} | AUM: ₹${f.aumCrores} Cr`);
    for (const log of f.syncLogs) {
      console.log(`  Log ID: ${log.id} | SyncType: ${log.syncType} | Status: ${log.status} | Month: ${log.portfolioMonth ? log.portfolioMonth.toISOString().slice(0, 10) : 'N/A'} | Records: ${log.recordsProcessed} | Source: ${log.source} | Started: ${log.startedAt.toISOString()}`);
    }
  }
}

main().catch(console.error).finally(() => prisma.$disconnect());
