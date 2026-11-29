const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient({ datasources: { db: { url: 'postgresql://postgres:7043@localhost:5432/mf_tracker?schema=public' } } });

async function checkProd() {
  const holdings = await prisma.fundHolding.count();
  const funds = await prisma.mutualFund.count();
  const verified = await prisma.mutualFund.count({ where: { portfolioStatus: 'PORTFOLIO_VERIFIED' } });
  const securities = await prisma.security.count();
  const syncLogs = await prisma.batchSyncLog.count();
  const auditLogs = (await prisma.$queryRaw`SELECT COUNT(*)::int as cnt FROM metadata_audit_logs;`)[0].cnt;
  const maxHolding = await prisma.fundHolding.findFirst({ orderBy: { id: 'desc' }, select: { id: true, createdAt: true } });
  const maxLog = await prisma.batchSyncLog.findFirst({ orderBy: { id: 'desc' }, select: { id: true, startedAt: true } });
  
  console.log('Production Metrics:', { holdings, funds, verified, securities, syncLogs, auditLogs, maxHolding, maxLog });
}

checkProd().catch(e => { console.error(e); process.exit(1); }).finally(() => prisma.$disconnect());
