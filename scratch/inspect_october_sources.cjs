const { PrismaClient } = require('../backend/node_modules/@prisma/client');
const prisma = new PrismaClient();

async function check() {
  const octDate = new Date('2026-10-31T00:00:00.000Z');
  const sampleFunds = await prisma.mutualFund.findMany({
    where: {
      holdings: {
        some: { portfolioMonth: octDate },
      },
    },
    take: 10,
    select: {
      id: true,
      schemeCode: true,
      schemeName: true,
      amc: { select: { code: true, name: true } },
      syncLogs: {
        where: { portfolioMonth: octDate },
        take: 1,
        select: { source: true, status: true },
      },
    },
  });

  console.log('Sample October 2026 funds from DB:');
  for (const f of sampleFunds) {
    console.log(`- [${f.schemeCode}] ${f.schemeName} (${f.amc.name})`);
    console.log(`    Source: ${f.syncLogs[0]?.source} | Status: ${f.syncLogs[0]?.status}`);
  }

  await prisma.$disconnect();
}

check().catch(console.error);
