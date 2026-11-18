const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient({
  datasources: {
    db: {
      url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker_v2?schema=public'
    }
  }
});

async function main() {
  const sec = await prisma.security.findUnique({
    where: { id: 2296 },
    include: {
      fundHoldings: {
        include: {
          mutualFund: { include: { amc: true } }
        }
      }
    }
  });

  console.log('Security ID 2296:', sec);
  console.log('Holdings for 2296:', sec.fundHoldings.map(h => ({
    fundSchemeCode: h.mutualFund.schemeCode,
    fundName: h.mutualFund.schemeName,
    amc: h.mutualFund.amc.code,
    shares: h.shares,
    marketValue: h.marketValueInInr,
    weightPercentage: h.weightPercentage,
    portfolioDate: h.portfolioDate
  })));

  // Also check ID 476: INF879O01068 (MUTUAL_FUND_UNIT)
  const sec476 = await prisma.security.findUnique({
    where: { id: 476 },
    include: {
      fundHoldings: {
        include: {
          mutualFund: { include: { amc: true } }
        }
      }
    }
  });
  console.log('\nSecurity ID 476 (MUTUAL_FUND_UNIT):', sec476);
  console.log('Holdings for 476:', sec476.fundHoldings.map(h => ({
    fundSchemeCode: h.mutualFund.schemeCode,
    fundName: h.mutualFund.schemeName,
    amc: h.mutualFund.amc.code,
    shares: h.shares,
    marketValue: h.marketValueInInr,
    weightPercentage: h.weightPercentage,
    portfolioDate: h.portfolioDate
  })));

  await prisma.$disconnect();
}

main().catch(console.error);
