const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient({
  datasources: {
    db: {
      url: 'postgresql://postgres:7043@localhost:5432/mf_tracker_task4_isolated?schema=public'
    }
  }
});

async function main() {
  console.log('--- Checking Capitalmind (AMC 62) ---');
  const cm = await prisma.mutualFund.findMany({
    where: { amcId: 62 },
    select: { id: true, schemeCode: true, schemeName: true, isin: true, portfolioStatus: true }
  });
  console.log(cm);

  console.log('--- Checking SBI Unavailable matching our files ---');
  const sbi = await prisma.mutualFund.findMany({
    where: {
      amcId: 4,
      OR: [
        { schemeName: { contains: 'Focused', mode: 'insensitive' } },
        { schemeName: { contains: 'Large Cap', mode: 'insensitive' } },
        { schemeName: { contains: 'Large & Midcap', mode: 'insensitive' } }
      ]
    },
    select: { id: true, schemeCode: true, schemeName: true, isin: true, portfolioStatus: true }
  });
  console.log('SBI candidates:', sbi);

  await prisma.$disconnect();
}

main().catch(console.error);
