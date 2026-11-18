const { buildApp } = require('../backend/src/app.js');

async function testVerifiedAsc() {
  const app = await buildApp({ logger: false });
  const res = await app.inject({
    method: 'GET',
    url: '/api/funds?portfolio_status=PORTFOLIO_VERIFIED&sort_by=family_aum&sort_order=asc&limit=50',
  });
  const data = JSON.parse(res.body).data;
  console.log(`Verified ASC funds count: ${data.length}`);
  let monotonic = true;
  for (let i = 0; i < data.length - 1; i++) {
    const a = data[i].familyAumCrores ?? data[i].aumCrores;
    const b = data[i + 1].familyAumCrores ?? data[i + 1].aumCrores;
    if (a > b || b === null) {
      console.log(`Violation at [${i}] ${a} > [${i+1}] ${b}`);
      monotonic = false;
    }
  }
  console.log(`Verified ASC is strictly monotonic: ${monotonic}`);
  await app.close();
}

testVerifiedAsc().catch(console.error);
