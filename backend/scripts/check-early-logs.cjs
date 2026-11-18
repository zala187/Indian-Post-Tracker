const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient({
  datasources: {
    db: {
      url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker_v2?schema=public'
    }
  }
});

async function main() {
  // Let's inspect the batch sync logs from ID 1 to 56
  const logs = await prisma.batchSyncLog.findMany({
    where: { id: { lte: 65 } },
    include: { mutualFund: true },
    orderBy: { id: 'asc' }
  });

  console.log(`Logs 1-65 count: ${logs.length}`);
  for (const l of logs) {
    console.log(`Log ${l.id}: [${l.mutualFund?.schemeCode}] ${l.mutualFund?.schemeName?.slice(0, 25)} | recs: ${l.recordsProcessed} | status: ${l.status} | time: ${l.startedAt?.toISOString()}`);
  }

  await prisma.$disconnect();
}

main().catch(console.error);
