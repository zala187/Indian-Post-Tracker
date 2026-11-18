const { PrismaClient } = require('../node_modules/@prisma/client');
const prisma = new PrismaClient();

async function run() {
  const amcs = await prisma.amc.findMany({
    include: {
      mutualFunds: {
        select: { id: true, schemeCode: true, portfolioStatus: true }
      }
    },
    orderBy: { id: 'asc' }
  });

  console.log('ALL 56 AMCS SCHEME COUNTS:');
  amcs.forEach(a => {
    const verified = a.mutualFunds.filter(f => f.portfolioStatus === 'PORTFOLIO_VERIFIED').length;
    const unverified = a.mutualFunds.filter(f => f.portfolioStatus !== 'PORTFOLIO_VERIFIED').length;
    console.log(`ID:${a.id.toString().padStart(2)} | CODE:${a.code.padEnd(25)} | TOTAL:${a.mutualFunds.length.toString().padStart(5)} | VERIFIED:${verified.toString().padStart(4)} | UNVERIFIED:${unverified.toString().padStart(4)} | NAME:${a.name}`);
  });

  // Check if any AMC has 375 schemes
  const match375 = amcs.filter(a => a.mutualFunds.length === 375 || a.mutualFunds.filter(f => f.portfolioStatus === 'PORTFOLIO_VERIFIED').length === 375 || a.mutualFunds.filter(f => f.portfolioStatus !== 'PORTFOLIO_VERIFIED').length === 375);
  console.log('\nMatches for 375:', match375.map(a => `${a.id}: ${a.code} (${a.mutualFunds.length})`));

  // Check any combination of AMCs summing to 375
  console.log('\nChecking combinations of AMCs summing to 375:');
  for (let i = 0; i < amcs.length; i++) {
    for (let j = i + 1; j < amcs.length; j++) {
      if (amcs[i].mutualFunds.length + amcs[j].mutualFunds.length === 375) {
        console.log(`Pair: ${amcs[i].code} (${amcs[i].mutualFunds.length}) + ${amcs[j].code} (${amcs[j].mutualFunds.length}) = 375`);
      }
    }
  }

  // Also check Axis Mutual Fund: in DB total funds is 397 (Direct Growth: 83, Regular Growth: 94).
  // What if 397 - 22 = 375?
  // What about Axis Mutual Fund's other funds?
  // Let's check where 375 or 9691 could have originated.

  await prisma.$disconnect();
}
run().catch(console.error);
