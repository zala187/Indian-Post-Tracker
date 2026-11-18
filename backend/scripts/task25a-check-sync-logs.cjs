const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient({ datasources: { db: { url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker_v2?schema=public' } } });

async function checkSyncLogs() {
  const logs = await prisma.batchSyncLog.findMany({
    orderBy: { id: 'asc' }
  });
  console.log(`Found ${logs.length} sync logs.`);
  logs.forEach(l => {
    console.log(`[${l.id}] ${l.batchName} | ${l.status} | Schemes: ${l.schemesProcessed} | Holdings: ${l.holdingsCreated} | ${l.errorMessage || ''}`);
  });
  await prisma.$disconnect();
}
checkSyncLogs().catch(err => console.error(err));
