const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function checkSamco() {
  const funds = await prisma.mutualFund.findMany({
    where: { amc: { code: 'samco-mf' } },
    select: { id: true, schemeCode: true, schemeName: true, planType: true, optionType: true, isin: true }
  });
  console.log('Samco funds in DB:', funds.length);
  funds.forEach(f => console.log(`  Code: ${f.schemeCode} | ${f.schemeName} | Plan: ${f.planType} | Option: ${f.optionType} | ISIN: ${f.isin}`));
}

checkSamco().catch(console.error).finally(() => prisma.$disconnect());
