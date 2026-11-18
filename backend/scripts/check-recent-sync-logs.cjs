const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const logs = await prisma.batchSyncLog.findMany({
    take: 5,
    orderBy: { startedAt: 'desc' }
  });
  console.log('Sample recent batch sync logs:', JSON.stringify(logs, null, 2));
}

main().catch(console.error).finally(() => prisma.$disconnect());
