const { PrismaClient } = require('@prisma/client');
const xlsx = require('xlsx');

const prisma = new PrismaClient({
  datasources: {
    db: {
      url: 'postgresql://postgres:7043@localhost:5432/mf_tracker_task4_isolated?schema=public'
    }
  }
});

async function main() {
  const heliosFunds = await prisma.mutualFund.findMany({
    where: { amcId: 47 },
    select: { id: true, schemeCode: true, schemeName: true, isin: true, portfolioStatus: true }
  });

  console.log(`Helios funds (${heliosFunds.length}):`);
  for (const f of heliosFunds) {
    console.log(`[${f.schemeCode}] status=${f.portfolioStatus} ISIN=${f.isin} Name=${f.schemeName}`);
  }

  await prisma.$disconnect();
}

main().catch(console.error);
