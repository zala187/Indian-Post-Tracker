const { PrismaClient } = require('@prisma/client');
const xlsx = require('xlsx');
const fs = require('fs');

const prisma = new PrismaClient({
  datasources: {
    db: {
      url: 'postgresql://postgres:7043@localhost:5432/mf_tracker_task4_isolated?schema=public'
    }
  }
});

async function main() {
  const funds = await prisma.mutualFund.findMany({
    where: { amcId: 49 },
    select: { id: true, schemeCode: true, schemeName: true, isin: true, portfolioStatus: true }
  });

  console.log(`Found ${funds.length} Zerodha funds:`);
  for (const f of funds) {
    console.log(`[${f.schemeCode}] status=${f.portfolioStatus} ISIN=${f.isin} Name=${f.schemeName}`);
  }

  await prisma.$disconnect();
}

main().catch(console.error);
