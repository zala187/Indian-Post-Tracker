const { PrismaClient } = require('../backend/node_modules/@prisma/client');
const p = new PrismaClient();

async function run() {
  const funds = await p.mutualFund.findMany({
    where: { isin: 'INF879O01068' },
    include: { amc: true }
  });
  console.log('Funds found with ISIN INF879O01068:', funds.length);
  funds.forEach(f => {
    console.log(`ID: ${f.id}, SchemeCode: ${f.schemeCode}, Name: ${f.schemeName}, Plan: ${f.planType}, Option: ${f.optionType}, Status: ${f.portfolioStatus}`);
  });
}

run().catch(console.error).finally(() => p.$disconnect());
