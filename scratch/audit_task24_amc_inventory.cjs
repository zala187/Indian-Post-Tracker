const { PrismaClient } = require('../backend/node_modules/@prisma/client');
const prisma = new PrismaClient();

async function runAudit() {
  const amcs = await prisma.amc.findMany({
    include: {
      _count: {
        select: { mutualFunds: true }
      },
      mutualFunds: {
        select: {
          id: true,
          schemeCode: true,
          schemeName: true,
          portfolioStatus: true,
          holdings: {
            take: 1,
            select: { id: true, portfolioMonth: true }
          }
        }
      }
    },
    orderBy: {
      mutualFunds: {
        _count: 'desc'
      }
    }
  });

  console.log(`Total AMCs in database: ${amcs.length}`);

  const verifiedAmcs = [];
  const remainingAmcs = [];

  for (const amc of amcs) {
    const totalSchemes = amc.mutualFunds.length;
    const verifiedSchemes = amc.mutualFunds.filter(f => f.portfolioStatus === 'PORTFOLIO_VERIFIED').length;
    const unverifiedSchemes = totalSchemes - verifiedSchemes;
    const hasAnyHoldings = amc.mutualFunds.some(f => f.holdings.length > 0);

    const item = {
      id: amc.id,
      code: amc.code,
      name: amc.name,
      totalSchemes,
      verifiedSchemes,
      unverifiedSchemes,
      hasAnyHoldings
    };

    if (verifiedSchemes > 0) {
      verifiedAmcs.push(item);
    } else {
      remainingAmcs.push(item);
    }
  }

  console.log(`\nVerified AMCs count: ${verifiedAmcs.length}`);
  console.log(`Remaining AMCs count: ${remainingAmcs.length}`);

  console.log('\n--- VERIFIED AMCs (15) ---');
  verifiedAmcs.forEach((a, idx) => {
    console.log(`${idx + 1}. [${a.code}] ${a.name} -> Verified: ${a.verifiedSchemes} / Total: ${a.totalSchemes} (Unverified: ${a.unverifiedSchemes})`);
  });

  console.log('\n--- REMAINING AMCs (41) ---');
  remainingAmcs.forEach((a, idx) => {
    console.log(`${idx + 1}. [${a.code}] ${a.name} -> Schemes: ${a.totalSchemes}`);
  });

  const totalVerifiedSchemes = verifiedAmcs.reduce((sum, a) => sum + a.verifiedSchemes, 0);
  const totalUnverifiedSchemesInVerifiedAmcs = verifiedAmcs.reduce((sum, a) => sum + a.unverifiedSchemes, 0);
  const totalSchemesInRemainingAmcs = remainingAmcs.reduce((sum, a) => sum + a.totalSchemes, 0);

  console.log('\n--- SCHEME TOTALS ---');
  console.log(`Total verified schemes: ${totalVerifiedSchemes}`);
  console.log(`Unverified schemes in 15 verified AMCs: ${totalUnverifiedSchemesInVerifiedAmcs}`);
  console.log(`Total schemes in 41 remaining AMCs: ${totalSchemesInRemainingAmcs}`);
  console.log(`Grand total unverified schemes: ${totalUnverifiedSchemesInVerifiedAmcs + totalSchemesInRemainingAmcs}`);
  console.log(`Grand total schemes: ${totalVerifiedSchemes + totalUnverifiedSchemesInVerifiedAmcs + totalSchemesInRemainingAmcs}`);

  await prisma.$disconnect();
}

runAudit().catch(console.error);
