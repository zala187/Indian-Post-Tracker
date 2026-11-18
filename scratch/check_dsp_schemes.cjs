const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function checkDspSchemes() {
  const dspFunds = await prisma.mutualFund.findMany({
    where: { amc: { code: 'dsp-mf' } },
    select: {
      id: true,
      schemeCode: true,
      schemeName: true,
      planType: true,
      optionType: true,
      category: true,
      portfolioStatus: true
    },
    orderBy: { schemeName: 'asc' }
  });

  console.log(`Total DSP funds in DB: ${dspFunds.length}`);
  console.log('Sample DSP funds:');
  dspFunds.slice(0, 20).forEach(f => {
    console.log(`  Code: ${f.schemeCode} | ${f.schemeName} | Plan: ${f.planType} | Option: ${f.optionType} | Cat: ${f.category}`);
  });
}

checkDspSchemes().catch(console.error).finally(() => prisma.$disconnect());
