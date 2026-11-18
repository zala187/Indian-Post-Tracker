const { PrismaClient } = require('../backend/node_modules/@prisma/client');
const prisma = new PrismaClient();

async function checkOverlap() {
  const verifiedGroups = await prisma.mutualFund.findMany({
    where: { portfolioStatus: 'PORTFOLIO_VERIFIED' },
    select: { amcId: true, schemeName: true }
  });
  const map = new Set(verifiedGroups.map(g => `${g.amcId}:::${g.schemeName}`));

  const unverified = await prisma.mutualFund.findMany({
    where: { portfolioStatus: 'PORTFOLIO_UNAVAILABLE' },
    select: { id: true, schemeCode: true, amcId: true, schemeName: true }
  });

  const matchingUnverified = unverified.filter(u => map.has(`${u.amcId}:::${u.schemeName}`));
  console.log(`Unverified schemes sharing (amcId, schemeName) with verified schemes: ${matchingUnverified.length}`);
  matchingUnverified.forEach(m => console.log(`  ${m.id}: ${m.schemeCode} - ${m.schemeName}`));
}

checkOverlap().catch(console.error).finally(() => prisma.$disconnect());
