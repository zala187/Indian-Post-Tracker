const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient({ datasources: { db: { url: 'postgresql://postgres:7043@localhost:5432/mf_tracker_task4_isolated?schema=public' } } });

async function auditStatus() {
  const codes = ['153536', '153552', '153171', '119834', '149361'];
  
  for (const c of codes) {
    const f = await prisma.mutualFund.findUnique({
      where: { schemeCode: c },
      include: {
        amc: true,
        syncLogs: { orderBy: { id: 'desc' }, take: 2 }
      }
    });
    
    // Check holding portfolioMonth
    const sampleHolding = await prisma.fundHolding.findFirst({
      where: { mutualFundId: f.id },
      select: { portfolioMonth: true }
    });

    console.log({
      id: f.id,
      amfiCode: f.schemeCode,
      name: f.schemeName,
      portfolioStatus: f.portfolioStatus,
      navDate: f.navDate,
      holdingPortfolioMonth: sampleHolding ? sampleHolding.portfolioMonth : null,
      syncLog: f.syncLogs[0] ? {
        id: f.syncLogs[0].id,
        syncType: f.syncLogs[0].syncType,
        status: f.syncLogs[0].status,
        recordsProcessed: f.syncLogs[0].recordsProcessed,
        source: f.syncLogs[0].source,
        portfolioMonth: f.syncLogs[0].portfolioMonth
      } : null
    });
  }
}

auditStatus().catch(e => { console.error(e); process.exit(1); }).finally(() => prisma.$disconnect());
