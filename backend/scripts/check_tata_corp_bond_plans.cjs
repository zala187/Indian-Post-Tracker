const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient({
  datasources: {
    db: {
      url: 'postgresql://postgres:7043@localhost:5432/mf_tracker_task4_isolated?schema=public'
    }
  }
});

async function main() {
  const funds = await prisma.mutualFund.findMany({
    where: {
      amcId: 16,
      schemeName: { contains: 'Corporate Bond', mode: 'insensitive' }
    },
    select: { id: true, schemeCode: true, schemeName: true, isin: true, planType: true, optionType: true, portfolioStatus: true }
  });

  console.log(`Found ${funds.length} Tata Corporate Bond funds in DB:`);
  funds.forEach(f => console.log(f));

  await prisma.$disconnect();
}

main().catch(console.error);
