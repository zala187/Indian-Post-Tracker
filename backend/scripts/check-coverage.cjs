const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function checkCoverage() {
  const verifiedCount = await prisma.mutualFund.count({ where: { portfolioStatus: 'PORTFOLIO_VERIFIED' } });
  console.log(`Current PORTFOLIO_VERIFIED in DB: ${verifiedCount}`);
  
  // Total schemes for these 8 active AMCs:
  const activeAmcCodes = ['nippon-mf', 'sbi-mf', 'tata-mf', 'baroda-bnp-paribas-mf', 'groww-mf', 'ppfas-mf', 'hdfc-mf', 'motilal-oswal-mf'];
  
  const amcStats = await prisma.mutualFund.groupBy({
    by: ['amcId'],
    where: {
      amc: { code: { in: activeAmcCodes } }
    },
    _count: { id: true },
  });

  const verifiedByAmc = await prisma.mutualFund.groupBy({
    by: ['amcId'],
    where: {
      amc: { code: { in: activeAmcCodes } },
      portfolioStatus: 'PORTFOLIO_VERIFIED'
    },
    _count: { id: true }
  });

  const amcs = await prisma.amc.findMany({ where: { code: { in: activeAmcCodes } } });
  const amcNameMap = new Map(amcs.map(a => [a.id, a.code]));

  console.log('\nCurrent status by AMC:');
  for (const a of amcs) {
    const total = amcStats.find(s => s.amcId === a.id)?._count?.id || 0;
    const verified = verifiedByAmc.find(s => s.amcId === a.id)?._count?.id || 0;
    console.log(`  ${a.code.padEnd(25)}: ${verified.toString().padStart(4)} verified / ${total.toString().padStart(4)} total`);
  }

  await prisma.$disconnect();
}

checkCoverage().catch(console.error);
