const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function inspectTer() {
  const fundsWithTer = await prisma.mutualFund.findMany({
    where: { expenseRatio: { not: null } },
    select: {
      schemeCode: true,
      schemeName: true,
      expenseRatio: true,
      aumCrores: true,
      amc: { select: { code: true, name: true } }
    }
  });

  console.log(`Found ${fundsWithTer.length} schemes with TER:`);
  for (const f of fundsWithTer) {
    console.log(`  ${f.schemeCode} | ${f.amc.code} | TER: ${f.expenseRatio}% | AUM: ₹${f.aumCrores} Cr | ${f.schemeName}`);
  }

  await prisma.$disconnect();
}

inspectTer().catch(console.error);
