const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient({
  datasources: { db: { url: 'postgresql://postgres:7043@localhost:5432/mf_tracker_task4_isolated?schema=public' } }
});

async function main() {
  console.log('=== MOTILAL OSWAL NASDAQ SCHEMES ===');
  const motilal = await prisma.mutualFund.findMany({
    where: { amc: { code: 'motilal-oswal-mf' }, schemeName: { contains: 'Nasdaq' } },
    select: { id: true, schemeCode: true, schemeName: true, isin: true, portfolioStatus: true, _count: { select: { holdings: true } } }
  });
  console.log(JSON.stringify(motilal, null, 2));

  console.log('\n=== CAPITALMIND SCHEMES ===');
  const cm = await prisma.mutualFund.findMany({
    where: { amc: { code: 'capitalmind-mf' } },
    select: { id: true, schemeCode: true, schemeName: true, isin: true, portfolioStatus: true, _count: { select: { holdings: true } } }
  });
  console.log(JSON.stringify(cm, null, 2));

  console.log('\n=== HELIOS FLEXICAP & BALANCED ADVANTAGE SCHEMES ===');
  const helios = await prisma.mutualFund.findMany({
    where: { amc: { code: 'helios-mf' }, schemeName: { in: ['Helios Flexi Cap Fund', 'Helios Balanced Advantage Fund'] } },
    select: { id: true, schemeCode: true, schemeName: true, isin: true, portfolioStatus: true, _count: { select: { holdings: true } } }
  });
  console.log(JSON.stringify(helios, null, 2));

  console.log('\n=== DSP LIQUID SCHEMES ===');
  const dsp = await prisma.mutualFund.findMany({
    where: { amc: { code: 'dsp-mf' }, schemeName: { contains: 'Liquid' } },
    select: { id: true, schemeCode: true, schemeName: true, isin: true, portfolioStatus: true, _count: { select: { holdings: true } } }
  });
  console.log(JSON.stringify(dsp, null, 2));

  await prisma.$disconnect();
}

main().catch(console.error);
