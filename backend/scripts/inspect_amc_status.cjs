const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient({
  datasources: { db: { url: 'postgresql://postgres:7043@localhost:5432/mf_tracker_task4_isolated?schema=public' } }
});

async function main() {
  const amcs = await prisma.amc.findMany({
    select: {
      id: true,
      name: true,
      code: true,
      mutualFunds: {
        select: {
          id: true,
          schemeCode: true,
          schemeName: true,
          portfolioStatus: true,
          _count: { select: { holdings: true } }
        }
      }
    },
    orderBy: { id: 'asc' }
  });

  const summary = amcs.map(a => {
    const totalFunds = a.mutualFunds.length;
    const verifiedFunds = a.mutualFunds.filter(f => f.portfolioStatus === 'PORTFOLIO_VERIFIED').length;
    const fundsWithHoldings = a.mutualFunds.filter(f => f._count.holdings > 0).length;
    const totalHoldings = a.mutualFunds.reduce((sum, f) => sum + f._count.holdings, 0);

    return {
      amcId: a.id,
      code: a.code,
      name: a.name,
      totalFunds,
      verifiedFunds,
      fundsWithHoldings,
      totalHoldings
    };
  });

  console.log('=== FULL AMC VERIFICATION SUMMARY (56 AMCs) ===');
  console.log(JSON.stringify(summary.map(s => ({
    amcId: s.amcId,
    code: s.code,
    name: s.name,
    verifiedFunds: s.verifiedFunds,
    totalFunds: s.totalFunds,
    totalHoldings: s.totalHoldings,
    status: s.verifiedFunds === s.totalFunds ? '100% VERIFIED' : (s.verifiedFunds > 0 ? 'PARTIALLY VERIFIED' : '0% VERIFIED')
  })), null, 2));

  await prisma.$disconnect();
}

main().catch(console.error);
