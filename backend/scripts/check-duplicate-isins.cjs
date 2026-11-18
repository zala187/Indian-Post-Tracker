const path = require('path');
const { PrismaClient } = require(path.resolve(__dirname, '../node_modules/@prisma/client'));
const prisma = new PrismaClient();

async function checkDuplicateIsins() {
  const duplicateIsins = await prisma.$queryRaw`
    SELECT isin, COUNT(*) as cnt
    FROM mutual_funds
    WHERE isin IS NOT NULL
    GROUP BY isin
    HAVING COUNT(*) > 1
  `;
  console.log(`Duplicate ISINs in mutual_funds (${duplicateIsins.length}):`);
  for (const item of duplicateIsins) {
    const funds = await prisma.mutualFund.findMany({
      where: { isin: item.isin },
      select: { id: true, schemeCode: true, schemeName: true, planType: true, optionType: true, amc: { select: { code: true } } }
    });
    console.log(`\nISIN: ${item.isin} (Count: ${item.cnt})`);
    funds.forEach(f => {
      console.log(`  - ID: ${f.id} | AMFI: ${f.schemeCode} | Name: "${f.schemeName}" | Plan: ${f.planType} | Option: ${f.optionType} | AMC: ${f.amc.code}`);
    });
  }

  await prisma.$disconnect();
}

checkDuplicateIsins().catch(console.error);
