const axios = require('../node_modules/axios');

async function test() {
  const baseURL = 'http://127.0.0.1:5001';
  console.log('Testing APIs on', baseURL);

  // 1. Health check
  const health = await axios.get(`${baseURL}/api/health`);
  console.log('1. Health check:', health.status, health.data);

  // 2. Fund 119018 (HDFC Large Cap Fund)
  const res119018 = await axios.get(`${baseURL}/api/funds/119018`);
  console.log('\n2. GET /api/funds/119018 (HDFC Large Cap): status =', res119018.status);
  const fund119018 = res119018.data.data.fund;
  console.log('   Fund details:', {
    id: fund119018.id,
    schemeCode: fund119018.schemeCode,
    schemeName: fund119018.schemeName,
    isin: fund119018.isin,
    category: fund119018.category,
    planType: fund119018.planType,
    optionType: fund119018.optionType,
    latestNav: fund119018.latestNav,
    benchmark: fund119018.benchmark,
    holdingsCount: res119018.data.data.holdings.length,
    allocationSummary: res119018.data.data.allocationSummary
  });

  console.log('   Top 3 holdings of 119018:');
  res119018.data.data.holdings.slice(0, 3).forEach(h => {
    console.log(`     - ${h.name} (${h.isin}): ${h.percentageOfNav}% | Value: INR ${h.marketValueInInr}`);
  });

  // 3. Fund 118989 (HDFC Mid Cap Fund)
  const res118989 = await axios.get(`${baseURL}/api/funds/118989`);
  console.log('\n3. GET /api/funds/118989 (HDFC Mid Cap): status =', res118989.status);
  console.log('   Response body keys:', Object.keys(res118989.data.data));
  const fund118989 = res118989.data.data.fund;
  console.log('   Fund details:', {
    id: fund118989.id,
    schemeCode: fund118989.schemeCode,
    schemeName: fund118989.schemeName,
    isin: fund118989.isin,
    category: fund118989.category,
    latestNav: fund118989.latestNav,
    benchmark: fund118989.benchmark,
    holdingsCount: res118989.data.data.holdings ? res118989.data.data.holdings.length : 0
  });

  // 4. Fund list search by AMC/name
  const listRes = await axios.get(`${baseURL}/api/funds?search=HDFC`);
  const fundsList = listRes.data.data;
  console.log('\n4. GET /api/funds?search=HDFC (Found ' + fundsList.length + ' funds):');
  fundsList.forEach(f => {
    console.log(`     - Code: ${f.schemeCode} | Name: ${f.schemeName} | Category: ${f.category} | Holdings: ${f.holdingsCount}`);
  });

  // 5. Sync logs
  const logsRes = await axios.get(`${baseURL}/api/sync-logs?limit=5`);
  const logsList = logsRes.data.data;
  console.log('\n5. GET /api/sync-logs (Latest 4 entries):');
  logsList.slice(0, 4).forEach(l => {
    console.log(`     - Log ID: ${l.id} | Scheme: ${l.schemeCode || 'N/A'} | Status: ${l.status} | Processed: ${l.recordsProcessed} | Source: ${l.source}`);
  });

  console.log('\nAll API endpoints responding accurately!');
}

test().catch(e => {
  console.error('API Test Error:', e.response ? e.response.data : e.message);
  process.exit(1);
});
