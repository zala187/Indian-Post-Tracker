const { PrismaClient } = require('../backend/node_modules/@prisma/client');
const prisma = new PrismaClient();

async function checkTataPharma() {
  const funds = await prisma.mutualFund.findMany({
    where: { schemeName: { contains: 'Tata India Pharma', mode: 'insensitive' } },
    select: {
      id: true,
      schemeCode: true,
      schemeName: true,
      planType: true,
      optionType: true,
      benchmark: true,
      isin: true
    }
  });

  console.log('Tata India Pharma records count:', funds.length);
  for (const f of funds) {
    console.log(`Code: ${f.schemeCode} | ISIN: ${f.isin} | Name: ${f.schemeName} | Plan: ${f.planType} | Option: ${f.optionType} | Benchmark: ${f.benchmark}`);
  }

  await prisma.$disconnect();
}

checkTataPharma().catch(err => {
  console.error(err);
  process.exit(1);
});
