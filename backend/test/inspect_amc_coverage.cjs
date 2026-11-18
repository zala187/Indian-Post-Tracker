const { PrismaClient } = require('../node_modules/@prisma/client');
const prisma = new PrismaClient();

async function run() {
  const amcs = await prisma.amc.findMany({
    include: {
      mutualFunds: {
        select: { id: true, portfolioStatus: true }
      }
    },
    orderBy: { id: 'asc' }
  });
  
  const summary = amcs.map(a => {
    const verified = a.mutualFunds.filter(f => f.portfolioStatus === 'PORTFOLIO_VERIFIED').length;
    const unavailable = a.mutualFunds.filter(f => f.portfolioStatus !== 'PORTFOLIO_VERIFIED').length;
    return {
      id: a.id,
      code: a.code,
      name: a.name,
      websiteUrl: a.websiteUrl,
      totalFunds: a.mutualFunds.length,
      verifiedFunds: verified,
      unavailableFunds: unavailable,
      status: verified > 0 ? 'PORTFOLIO_VERIFIED' : 'PORTFOLIO_UNAVAILABLE'
    };
  });
  
  const unverified = summary.filter(s => s.status === 'PORTFOLIO_UNAVAILABLE');
  console.log(`UNVERIFIED AMCS COUNT: ${unverified.length}`);
  unverified.forEach((a, idx) => {
    console.log(`${idx + 1}. ID:${a.id} | CODE:${a.code} | FUNDS:${a.totalFunds} | NAME:${a.name} | WEB:${a.websiteUrl || 'NULL'}`);
  });
  
  await prisma.$disconnect();
}
run().catch(async (e) => {
  console.error(e);
  await prisma.$disconnect();
  process.exit(1);
});
