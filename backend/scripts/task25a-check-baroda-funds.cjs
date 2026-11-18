const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient({ datasources: { db: { url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker_v2?schema=public' } } });

async function checkBaroda() {
  const funds = await prisma.mutualFund.findMany({
    where: { id: { in: [1364, 1490, 1605, 1788, 1888] } },
    select: { id: true, schemeCode: true, schemeName: true, category: true, aumCrores: true, benchmark: true }
  });
  console.log('Baroda funds in DB:');
  funds.forEach(f => console.log(`[ID ${f.id}] Code: ${f.schemeCode} | ${f.schemeName} | Cat: ${f.category} | AUM: ${f.aumCrores}`));
  await prisma.$disconnect();
}
checkBaroda().catch(err => console.error(err));
