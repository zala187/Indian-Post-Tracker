const { PrismaClient } = require('./backend/node_modules/@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const codes = ['148471', '148472', '148474', '148475'];
  const schemes = await prisma.scheme.findMany({
    where: { schemeCode: { in: codes } },
    include: { amc: true }
  });
  console.log('--- DATABASE SCHEMES ---');
  for (const s of schemes) {
    console.log({
      schemeCode: s.schemeCode,
      schemeName: s.schemeName,
      isin: s.isin,
      planType: s.planType,
      optionType: s.optionType,
      nav: s.nav,
      navDate: s.navDate,
      aumCrores: s.aumCrores,
      schemeFamily: s.schemeFamily,
      amcName: s.amc ? s.amc.name : null
    });
  }

  // Also check if there are nav records in other tables or sync records
  const syncLogs = await prisma.batchSyncLog.findMany({
    where: {
      schemeCode: { in: codes }
    }
  });
  console.log('--- BATCH SYNC LOGS ---');
  for (const log of syncLogs) {
    console.log({
      id: log.id,
      schemeCode: log.schemeCode,
      source: log.source,
      status: log.status,
      recordsCount: log.recordsCount,
      completedAt: log.completedAt
    });
  }
}

main().catch(console.error).finally(() => prisma.$disconnect());
