const { PrismaClient } = require('../backend/node_modules/@prisma/client');
const prisma = new PrismaClient();

async function inspectSiblings() {
  const seededFunds = await prisma.mutualFund.findMany({
    where: { fundManager: { not: null }, exitLoad: { not: null } },
    select: {
      id: true,
      schemeCode: true,
      schemeName: true,
      planType: true,
      optionType: true,
      fundManager: true,
      exitLoad: true,
      benchmark: true,
      amc: { select: { code: true } }
    }
  });

  console.log(`Seeded primary schemes: ${seededFunds.length}`);
  let totalSiblings = 0;

  for (const s of seededFunds) {
    const siblings = await prisma.mutualFund.findMany({
      where: {
        amc: { code: s.amc.code },
        schemeName: s.schemeName,
        id: { not: s.id }
      },
      select: {
        id: true,
        schemeCode: true,
        schemeName: true,
        planType: true,
        optionType: true,
        fundManager: true,
        exitLoad: true,
        portfolioStatus: true
      }
    });

    console.log(`\nFamily: ${s.schemeName} (${s.amc.code})`);
    console.log(`  Seed [${s.schemeCode}] (${s.planType} - ${s.optionType}): Mgr = ${s.fundManager.slice(0, 30)}...`);
    console.log(`  Siblings found: ${siblings.length}`);
    siblings.forEach(sib => {
      console.log(`    -> [${sib.schemeCode}] ${sib.planType} - ${sib.optionType} (status: ${sib.portfolioStatus}, hasMgr: ${Boolean(sib.fundManager)})`);
    });
    totalSiblings += siblings.length;
  }

  console.log(`\nTotal sibling companion plans to enrich: ${totalSiblings}`);
}

inspectSiblings().catch(console.error).finally(() => prisma.$disconnect());
