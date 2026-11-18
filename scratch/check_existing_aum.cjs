const { PrismaClient } = require('../backend/node_modules/@prisma/client');
const prisma = new PrismaClient();

async function checkAum() {
  const verified = await prisma.mutualFund.findMany({
    where: { holdings: { some: {} } },
    select: {
      schemeCode: true,
      schemeName: true,
      aumCrores: true,
      planType: true,
      optionType: true,
      amc: { select: { code: true } }
    },
    take: 30
  });

  console.log('Sample existing verified funds aumCrores:');
  for (const f of verified) {
    console.log(`  ${f.schemeCode} | ${f.amc.code} | aumCrores: ${f.aumCrores} | ${f.planType} ${f.optionType} | ${f.schemeName}`);
  }

  const nullCount = await prisma.mutualFund.count({
    where: { holdings: { some: {} }, aumCrores: null }
  });
  const notNullCount = await prisma.mutualFund.count({
    where: { holdings: { some: {} }, aumCrores: { not: null } }
  });
  console.log(`\nVerified funds with aumCrores NULL: ${nullCount}`);
  console.log(`Verified funds with aumCrores NOT NULL: ${notNullCount}`);
}

checkAum().catch(console.error).finally(() => prisma.$disconnect());
