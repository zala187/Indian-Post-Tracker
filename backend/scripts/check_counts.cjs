const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient({
  datasources: { db: { url: 'postgresql://postgres:7043@localhost:5432/mf_tracker_task4_isolated?schema=public' } }
});
async function check() {
  const h = await prisma.fundHolding.count();
  const f = await prisma.mutualFund.count();
  const v = await prisma.mutualFund.count({ where: { portfolioStatus: 'PORTFOLIO_VERIFIED' } });
  const s = await prisma.security.count();
  const l = await prisma.batchSyncLog.count();
  console.log({ holdings: h, funds: f, verifiedFunds: v, securities: s, syncLogs: l });
  await prisma.$disconnect();
}
check();
