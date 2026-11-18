const axios = require('axios');

async function testEndpoints() {
  const baseURL = 'http://127.0.0.1:5001';
  console.log('=== VERIFYING LIVE BACKEND DAEMON (PORT 5001) ===\n');

  // Test Scheme 7 (SBI Large Cap)
  const res7 = await axios.get(`${baseURL}/api/funds/7`);
  const f7 = res7.data.data.fund;
  console.log(`[Scheme 7 - ${f7.schemeName}]`);
  console.log(`  AUM (Crores): ${f7.aumCrores} (Expected: ~52372.68 Cr)`);
  console.log(`  Benchmark:    ${f7.benchmark} (Expected: BSE 100 TRI)`);
  console.log(`  Manager:      ${f7.fundManager}`);
  console.log(`  Holdings:     ${res7.data.data.holdings.length} holdings`);

  // Test Scheme 8 (Nippon Growth Mid Cap)
  const res8 = await axios.get(`${baseURL}/api/funds/8`);
  const f8 = res8.data.data.fund;
  console.log(`\n[Scheme 8 - ${f8.schemeName}]`);
  console.log(`  AUM (Crores): ${f8.aumCrores} (Expected: ~50176.01 Cr)`);
  console.log(`  Benchmark:    ${f8.benchmark} (Expected: NIFTY MIDCAP 150 TRI)`);
  console.log(`  Manager:      ${f8.fundManager}`);
  console.log(`  Holdings:     ${res8.data.data.holdings.length} holdings`);

  // Test Scheme 9 (HDFC Large Cap)
  const res9 = await axios.get(`${baseURL}/api/funds/9`);
  const f9 = res9.data.data.fund;
  console.log(`\n[Scheme 9 - ${f9.schemeName}]`);
  console.log(`  AUM (Crores): ${f9.aumCrores} (Expected: ~37293.95 Cr)`);
  console.log(`  Benchmark:    ${f9.benchmark} (Expected: NIFTY 100 TRI)`);
  console.log(`  Manager:      ${f9.fundManager}`);
  console.log(`  Holdings:     ${res9.data.data.holdings.length} holdings`);

  // Test an unverified scheme (e.g. Scheme 10)
  const res10 = await axios.get(`${baseURL}/api/funds/10`);
  const f10 = res10.data.data.fund;
  console.log(`\n[Unverified Scheme 10 - ${f10.schemeName}]`);
  console.log(`  Status:       ${f10.portfolioStatus}`);
  console.log(`  AUM:          ${f10.aumCrores}`);
  console.log(`  Holdings:     ${res10.data.data.holdings.length} holdings`);

  console.log('\n=== LIVE ENDPOINTS VERIFICATION COMPLETE ===');
}

testEndpoints().catch(err => {
  console.error('LIVE PROBE FAILED:', err.message);
  process.exit(1);
});
