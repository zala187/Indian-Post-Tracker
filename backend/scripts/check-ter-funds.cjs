const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const fundsWithTer = await prisma.mutualFund.findMany({
    where: { expenseRatio: { not: null } },
    select: {
      id: true,
      schemeCode: true,
      schemeName: true,
      expenseRatio: true,
      aumCrores: true,
      portfolioStatus: true,
      amc: { select: { code: true, name: true } }
    }
  });

  console.log(`Found ${fundsWithTer.length} schemes with expenseRatio:`);
  console.log(JSON.stringify(fundsWithTer, null, 2));
}

main().catch(console.error).finally(() => prisma.$disconnect());
