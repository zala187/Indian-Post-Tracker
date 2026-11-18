const { PrismaClient } = require('../node_modules/@prisma/client');
const prisma = new PrismaClient({ datasources: { db: { url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker_v2?schema=public' } } });

async function check() {
  const fund = await prisma.mutualFund.findUnique({
    where: { schemeCode: '118989' },
    include: {
      syncLogs: true,
      _count: { select: { holdings: true } }
    }
  });
  console.log('Fund 118989:', {
    id: fund?.id,
    schemeCode: fund?.schemeCode,
    schemeName: fund?.schemeName,
    isin: fund?.isin,
    category: fund?.category,
    holdingsCount: fund?._count?.holdings
  });
  console.log('Sync logs for 118989:', fund?.syncLogs);
  await prisma.$disconnect();
}

check().catch(console.error);
