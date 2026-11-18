const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient({
  datasources: {
    db: { url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker_v2?schema=public' }
  }
});

async function main() {
  console.log('--- SBI Contra & Magnum Global ---');
  const sbi = await prisma.mutualFund.findMany({
    where: {
      amc: { code: 'sbi-mf' },
      schemeName: { contains: 'Contra', mode: 'insensitive' }
    },
    select: { schemeCode: true, schemeName: true, planType: true, optionType: true }
  });
  sbi.forEach(x => console.log(x.schemeCode, x.planType, x.optionType, x.schemeName));

  console.log('\n--- Baroda Aggressive Hybrid & Arbitrage ---');
  const baroda = await prisma.mutualFund.findMany({
    where: {
      amc: { code: 'baroda-bnp-paribas-mf' },
      OR: [
        { schemeName: { contains: 'Aggressive Hybrid', mode: 'insensitive' } },
        { schemeName: { contains: 'Arbitrage', mode: 'insensitive' } }
      ]
    },
    select: { schemeCode: true, schemeName: true, planType: true, optionType: true }
  });
  baroda.forEach(x => console.log(x.schemeCode, x.planType, x.optionType, x.schemeName));

  await prisma.$disconnect();
}

main().catch(async (e) => {
  console.error(e);
  await prisma.$disconnect();
  process.exit(1);
});
