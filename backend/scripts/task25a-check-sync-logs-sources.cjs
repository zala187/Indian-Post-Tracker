const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient({ datasources: { db: { url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker_v2?schema=public' } } });

async function checkSyncLogs() {
  const logs = await prisma.batchSyncLog.findMany({
    where: { mutualFundId: { not: null } },
    include: { mutualFund: { select: { id: true, schemeCode: true, schemeName: true } } },
    orderBy: { id: 'asc' }
  });
  console.log(`Found ${logs.length} fund sync logs.`);
  logs.forEach(l => {
    console.log(`[Fund ${l.mutualFundId}] Code: ${l.mutualFund?.schemeCode} | Records: ${l.recordsProcessed} | Source: ${l.source}`);
  });
  await prisma.$disconnect();
}
checkSyncLogs().catch(err => console.error(err));
