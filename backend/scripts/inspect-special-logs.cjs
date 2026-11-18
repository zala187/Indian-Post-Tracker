const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient({
  datasources: {
    db: {
      url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker_v2?schema=public'
    }
  }
});

async function main() {
  const logs = await prisma.batchSyncLog.findMany({
    where: { id: { in: [28, 39, 62] } }
  });
  console.log('Special system logs:');
  console.log(JSON.stringify(logs, null, 2));

  await prisma.$disconnect();
}

main().catch(console.error);
