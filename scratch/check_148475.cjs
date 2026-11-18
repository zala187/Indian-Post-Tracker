const path = require('path');
const { PrismaClient } = require(path.resolve(__dirname, '../backend/node_modules/@prisma/client'));
const prisma = new PrismaClient({
  datasources: { db: { url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker?schema=public' } }
});

async function run() {
  const f = await prisma.mutualFund.findUnique({
    where: { schemeCode: '148475' },
    include: {
      amc: true,
      syncLogs: { orderBy: { startedAt: 'desc' }, take: 2 },
      _count: { select: { holdings: true } }
    }
  });
  console.log('Fund 148475:', {
    schemeCode: f.schemeCode,
    schemeName: f.schemeName,
    portfolioStatus: f.portfolioStatus,
    aumCrores: f.aumCrores,
    holdingsCount: f._count.holdings,
    syncLogs: f.syncLogs.map(l => ({ source: l.source, status: l.status, startedAt: l.startedAt }))
  });

  const siblings = await prisma.mutualFund.findMany({
    where: { schemeName: { contains: 'Baroda BNP Paribas Large and Mid Cap' } },
    select: { schemeCode: true, schemeName: true, planType: true, optionType: true, aumCrores: true }
  });
  console.log('Siblings:', siblings);
}

run().then(() => prisma.$disconnect());
