const { PrismaClient } = require('../backend/node_modules/@prisma/client');
const prisma = new PrismaClient({
  datasources: { db: { url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker?schema=public' } }
});

async function checkCompanionPlans() {
  // Let's find umbrella names for schemes that have fundManager
  const seeds = await prisma.mutualFund.findMany({
    where: {
      portfolioStatus: 'PORTFOLIO_VERIFIED',
      fundManager: { not: null },
      exitLoad: { not: null }
    },
    select: {
      id: true,
      schemeCode: true,
      schemeName: true,
      fundManager: true,
      exitLoad: true,
      benchmark: true,
      amcId: true,
      amc: { select: { code: true } }
    }
  });

  console.log(`Seeds with Fund Manager & Exit Load: ${seeds.length}`);

  // Let's check for each distinct scheme name how many sibling plans exist
  const distinctSeeds = new Map();
  for (const s of seeds) {
    const key = `${s.amcId}_${s.schemeName.toLowerCase().trim()}`;
    if (!distinctSeeds.has(key)) {
      distinctSeeds.set(key, s);
    }
  }

  console.log(`Distinct umbrella schemes with metadata: ${distinctSeeds.size}`);

  let potentialPropagations = 0;
  for (const [key, seed] of distinctSeeds.entries()) {
    // Find all schemes with matching name in the same AMC
    const siblings = await prisma.mutualFund.findMany({
      where: {
        amcId: seed.amcId,
        schemeName: seed.schemeName,
        OR: [
          { fundManager: null },
          { exitLoad: null }
        ]
      },
      select: {
        id: true,
        schemeCode: true,
        schemeName: true,
        fundManager: true,
        exitLoad: true,
        portfolioStatus: true
      }
    });

    if (siblings.length > 0) {
      console.log(`- Umbrella: "${seed.schemeName}" (${seed.amc.code}) -> ${siblings.length} sibling plans missing manager/exit:`);
      for (const sib of siblings) {
        console.log(`    [Scheme ${sib.schemeCode}] status=${sib.portfolioStatus} | mgr=${sib.fundManager ? 'YES' : 'NULL'} | exit=${sib.exitLoad ? 'YES' : 'NULL'}`);
      }
      potentialPropagations += siblings.length;
    }
  }

  console.log(`\nTotal potential exact-name sibling propagations: ${potentialPropagations}`);
}

checkCompanionPlans().catch(console.error).finally(() => prisma.$disconnect());
