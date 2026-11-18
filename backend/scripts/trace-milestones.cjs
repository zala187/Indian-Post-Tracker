const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient({
  datasources: {
    db: {
      url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker_v2?schema=public'
    }
  }
});

async function main() {
  // Let's inspect all sync logs in DB ordered by id
  const logs = await prisma.batchSyncLog.findMany({
    orderBy: { id: 'asc' },
    include: { mutualFund: true }
  });

  // Track database state (fund -> records) over time
  const fundState = new Map();
  const historyMilestones = [];

  for (const log of logs) {
    if (log.mutualFundId && log.recordsProcessed > 0 && ['SUCCESS', 'COMPLETED', 'CORRECTED'].includes(log.status)) {
      fundState.set(log.mutualFundId, {
        fundId: log.mutualFundId,
        schemeCode: log.mutualFund?.schemeCode,
        schemeName: log.mutualFund?.schemeName,
        records: log.recordsProcessed
      });

      const totalFunds = fundState.size;
      const totalHoldings = Array.from(fundState.values()).reduce((s, f) => s + f.records, 0);

      if (totalFunds === 25 || totalFunds === 37 || totalFunds === 57 || totalHoldings === 1784 || totalHoldings === 2589) {
        historyMilestones.push({
          logId: log.id,
          timestamp: log.startedAt?.toISOString(),
          fundCode: log.mutualFund?.schemeCode,
          totalFunds,
          totalHoldings
        });
      }
    }
  }

  console.log('Key Milestones found:');
  console.table(historyMilestones);

  await prisma.$disconnect();
}

main().catch(console.error);
