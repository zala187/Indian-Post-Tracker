const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient({
  datasources: {
    db: {
      url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker_v2?schema=public'
    }
  }
});

async function main() {
  // Let's inspect the batch sync logs from ID 1 to 60 to see which 25 funds were imported first
  const logs = await prisma.batchSyncLog.findMany({
    where: {
      status: { in: ['SUCCESS', 'COMPLETED'] },
      recordsProcessed: { gt: 0 }
    },
    include: { mutualFund: true },
    orderBy: { startedAt: 'asc' }
  });

  console.log(`Successful/Completed sync logs with gt 0 records: ${logs.length}`);

  // Find unique mutualFundIds in chronological order
  const fundSeen = new Map();
  for (const log of logs) {
    if (!fundSeen.has(log.mutualFundId)) {
      fundSeen.set(log.mutualFundId, {
        fundId: log.mutualFundId,
        schemeCode: log.mutualFund?.schemeCode,
        schemeName: log.mutualFund?.schemeName,
        firstLogId: log.id,
        firstRecords: log.recordsProcessed,
        startedAt: log.startedAt
      });
    }
  }

  const fundList = Array.from(fundSeen.values());
  console.log(`Unique funds in sync order: ${fundList.length}`);

  let cumHoldings = 0;
  fundList.forEach((f, i) => {
    cumHoldings += f.firstRecords;
    console.log(`${i + 1}. [${f.schemeCode}] records: ${f.firstRecords} | cum: ${cumHoldings} | date: ${f.startedAt?.toISOString()} | name: ${f.schemeName?.slice(0, 30)}`);
  });

  await prisma.$disconnect();
}

main().catch(console.error);
