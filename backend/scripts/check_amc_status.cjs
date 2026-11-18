const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const amcs = await prisma.amc.findMany({
    include: {
      mutualFunds: {
        select: {
          id: true,
          portfolioStatus: true,
          schemeCode: true,
          schemeName: true,
          _count: {
            select: { holdings: true }
          }
        }
      }
    },
    orderBy: { name: 'asc' }
  });

  console.log('--- ALL AMCs IN mf_tracker_v2 ---');
  const verifiedAmcs = [];
  const unverifiedAmcs = [];

  for (const amc of amcs) {
    const totalFunds = amc.mutualFunds.length;
    const verifiedFunds = amc.mutualFunds.filter(f => f.portfolioStatus === 'PORTFOLIO_VERIFIED');
    const totalHoldings = amc.mutualFunds.reduce((sum, f) => sum + f._count.holdings, 0);

    if (verifiedFunds.length > 0) {
      verifiedAmcs.push({
        id: amc.id,
        code: amc.code,
        name: amc.name,
        totalFunds,
        verifiedFunds: verifiedFunds.length,
        totalHoldings
      });
    } else {
      unverifiedAmcs.push({
        id: amc.id,
        code: amc.code,
        name: amc.name,
        totalFunds
      });
    }
  }

  console.log(`\n=== CURRENTLY VERIFIED AMCs (${verifiedAmcs.length}) ===`);
  console.table(verifiedAmcs);

  console.log(`\n=== UNVERIFIED AMCs (${unverifiedAmcs.length}) ===`);
  console.table(unverifiedAmcs);
}

main().catch(console.error).finally(() => prisma.$disconnect());
