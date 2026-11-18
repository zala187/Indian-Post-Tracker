const { buildApp } = require('../backend/src/app.js');

async function check() {
  const app = await buildApp({ logger: false });
  const resAsc = await app.inject({
    method: 'GET',
    url: '/api/funds?sort_by=family_aum&sort_order=asc&page=1&limit=25',
  });
  const data = JSON.parse(resAsc.body).data;
  console.log('Page 1 ASC funds:');
  data.forEach((f, idx) => {
    console.log(`[${idx}] ID: ${f.id}, Code: ${f.schemeCode}, Name: ${f.schemeName}, familyAum: ${f.familyAumCrores}, aumCrores: ${f.aumCrores}, status: ${f.portfolioStatus}`);
  });
  await app.close();
}

check().catch(console.error);
