const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient({ datasources: { db: { url: 'postgresql://postgres:7043@localhost:5432/mf_tracker_task4_isolated?schema=public' } } });
const prismaProd = new PrismaClient({ datasources: { db: { url: 'postgresql://postgres:7043@localhost:5432/mf_tracker?schema=public' } } });

async function checkCounts() {
  console.log('=== ISOLATED DB COUNTS ===');
  const holdings = await prisma.fundHolding.count();
  const funds = await prisma.mutualFund.count();
  const verifiedFunds = await prisma.mutualFund.count({ where: { portfolioStatus: 'PORTFOLIO_VERIFIED' } });
  const unavailableFunds = await prisma.mutualFund.count({ where: { portfolioStatus: 'PORTFOLIO_UNAVAILABLE' } });
  const securities = await prisma.security.count();
  const syncLogs = await prisma.batchSyncLog.count();
  const recentLogs = await prisma.batchSyncLog.findMany({
    orderBy: { id: 'desc' },
    take: 15
  });

  console.log({ holdings, funds, verifiedFunds, unavailableFunds, securities, syncLogs });
  console.log('Recent Logs:');
  recentLogs.forEach(l => console.log({ id: l.id, fundId: l.mutualFundId, type: l.syncType, status: l.status, records: l.recordsProcessed, source: l.source }));

  console.log('\n=== PRODUCTION DB FORENSIC AUDIT (Max IDs & Timestamps) ===');
  const prodMaxHolding = await prismaProd.fundHolding.findFirst({ orderBy: { id: 'desc' }, select: { id: true, createdAt: true } });
  const prodMaxLog = await prismaProd.batchSyncLog.findFirst({ orderBy: { id: 'desc' }, select: { id: true, startedAt: true } });
  const prodMaxSecurity = await prismaProd.security.findFirst({ orderBy: { id: 'desc' }, select: { id: true, createdAt: true } });
  console.log('Prod Max Holding:', prodMaxHolding);
  console.log('Prod Max Log:', prodMaxLog);
  console.log('Prod Max Security:', prodMaxSecurity);

  // Check if any fund in prod was updated recently (e.g. within last 2 hours)
  const twoHoursAgo = new Date(Date.now() - 2 * 60 * 60 * 1000);
  const recentlyUpdatedProdFunds = await prismaProd.mutualFund.count({
    where: { updatedAt: { gte: twoHoursAgo } }
  });
  console.log('Recently updated prod funds count:', recentlyUpdatedProdFunds);
}

checkCounts().catch(e => { console.error(e); process.exit(1); }).finally(() => {
  prisma.$disconnect();
  prismaProd.$disconnect();
});
