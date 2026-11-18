const { PrismaClient } = require('../backend/node_modules/@prisma/client');
const prisma = new PrismaClient();

async function checkDb() {
  const f135790 = await prisma.mutualFund.findUnique({
    where: { schemeCode: '135790' },
    select: { id: true, schemeCode: true, schemeName: true, planType: true, optionType: true, benchmark: true, isin: true }
  });
  console.log('Scheme 135790 in DB:', f135790);

  const digitalFunds = await prisma.mutualFund.findMany({
    where: { schemeName: { contains: 'Tata Digital India' } },
    select: { id: true, schemeCode: true, schemeName: true, planType: true, optionType: true, benchmark: true, isin: true }
  });
  console.log('\nTata Digital India funds in DB:');
  console.table(digitalFunds);

  const bankingFunds = await prisma.mutualFund.findMany({
    where: { schemeName: { contains: 'Tata Banking & Financial' } },
    select: { id: true, schemeCode: true, schemeName: true, planType: true, optionType: true, benchmark: true, isin: true }
  });
  console.log('\nTata Banking & Financial Services funds in DB:');
  console.table(bankingFunds);
}

checkDb().catch(console.error).finally(() => prisma.$disconnect());
