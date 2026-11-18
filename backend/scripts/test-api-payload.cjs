const path = require('path');
const { PrismaClient } = require(path.resolve(__dirname, '../node_modules/@prisma/client'));
const prisma = new PrismaClient();

async function testApiPayload() {
  const { buildApp } = await import('../src/app.js');
  const app = await buildApp();

  const res = await app.inject({
    method: 'GET',
    url: '/api/funds?search=Parag Parikh Flexi'
  });

  const body = JSON.parse(res.body);
  console.log(`Status: ${res.statusCode} | Total: ${body.pagination.total}`);
  console.log('Results:');
  body.data.forEach((f, i) => {
    console.log(`  ${i+1}. ID: ${f.id} | AMFI: ${f.schemeCode} | ISIN: ${f.isin} | Name: "${f.schemeName}" | Plan: "${f.planType}" | Option: "${f.optionType}" | AUM: ₹${f.aumCrores} Cr | NAV: ₹${f.latestNav} | TER: ${f.expenseRatio}%`);
  });

  await app.close();
  await prisma.$disconnect();
}

testApiPayload().catch(console.error);
