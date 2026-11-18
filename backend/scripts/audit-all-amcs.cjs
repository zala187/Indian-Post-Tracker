const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient({
  datasources: {
    db: {
      url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker_v2?schema=public'
    }
  }
});

async function run() {
  const amcs = await prisma.amc.findMany({
    include: { _count: { select: { mutualFunds: true } } },
    orderBy: { mutualFunds: { _count: 'desc' } }
  });
  console.log('Total AMCs:', amcs.length);
  console.table(amcs.map(a => ({ id: a.id, code: a.code, name: a.name.slice(0, 35), schemes: a._count.mutualFunds })));
  await prisma.$disconnect();
}

run().catch(console.error);
