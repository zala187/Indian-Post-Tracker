const axios = require('../node_modules/axios');

async function testFrontendAndApi() {
  const viteURL = 'http://127.0.0.1:5173';
  const apiURL = 'http://127.0.0.1:5001';

  console.log('======================================================================');
  console.log('   FRONTEND POLISH & INTEGRATION AUDIT SUITE                         ');
  console.log('======================================================================\n');

  // 1. Vite Server Check
  console.log('[1/4] Checking Frontend Vite Dev Server...');
  const viteRes = await axios.get(viteURL);
  console.log(` - Vite Root (HTTP ${viteRes.status}): OK, returned HTML of length ${viteRes.data.length}`);

  // 2. Route Verification through Vite Proxy
  console.log('\n[2/4] Testing Route Endpoints through Vite...');
  const routes = [
    { name: 'Mutual Fund Directory', path: '/funds' },
    { name: 'PPFAS Flexi Cap Fund Detail', path: '/funds/1' },
    { name: 'HDFC Large Cap Fund Detail', path: '/funds/119018' },
    { name: 'HDFC Mid Cap Fund Detail (0 holdings)', path: '/funds/118989' },
    { name: 'HDFC Bank Security Cross-Holdings', path: '/securities/INE040A01034' },
    { name: 'Sync Logs & Audit Trail', path: '/admin/sync-logs' }
  ];

  for (const r of routes) {
    const res = await axios.get(`${viteURL}${r.path}`);
    console.log(` - Route ${r.name.padEnd(35)} (${r.path}): HTTP ${res.status}`);
  }

  // 3. API Integration Verification (Direct & Proxied)
  console.log('\n[3/4] Verifying Backend API Ingestion & Data Delivery...');
  
  // Health
  const health = await axios.get(`${apiURL}/api/health`);
  console.log(` - Health check: status=${health.data.status}, db=${health.data.database.target}`);

  // List Funds
  const fundsRes = await axios.get(`${apiURL}/api/funds?limit=25`);
  const funds = fundsRes.data.data;
  console.log(` - GET /api/funds returned ${funds.length} funds (total=${fundsRes.data.pagination.total})`);

  // Scheme 119018 (HDFC Large Cap)
  const f119018 = await axios.get(`${apiURL}/api/funds/119018`);
  const d119018 = f119018.data.data;
  console.log(` - Scheme 119018 (${d119018.fund.schemeName}): ${d119018.holdings.length} holdings, ISIN=${d119018.fund.isin}`);

  // Scheme 118989 (HDFC Mid Cap)
  const f118989 = await axios.get(`${apiURL}/api/funds/118989`);
  const d118989 = f118989.data.data;
  console.log(` - Scheme 118989 (${d118989.fund.schemeName}): ${d118989.holdings.length} holdings, ISIN=${d118989.fund.isin}`);

  // Security INE040A01034
  const secRes = await axios.get(`${apiURL}/api/securities/INE040A01034`);
  const sec = secRes.data.data;
  console.log(` - Security ${sec.security.isin} (${sec.security.name}): held in ${sec.holdingFunds.length} funds`);

  // Sync logs
  const logsRes = await axios.get(`${apiURL}/api/sync-logs?limit=5`);
  console.log(` - GET /api/sync-logs: ${logsRes.data.data.length} logs retrieved (total=${logsRes.data.total})`);

  // 4. Client Bundle Audit
  console.log('\n[4/4] Client Bundle Assets Verification...');
  const fs = require('fs');
  const distHtml = fs.readFileSync('c:/Users/zalam/OneDrive/Documents/Anti/Indian-Post-Tracker/frontend/dist/index.html', 'utf8');
  console.log(` - Production dist/index.html verified (${distHtml.length} bytes)`);

  console.log('\n======================================================================');
  console.log('   ALL AUDIT CHECKS PASSED WITH ZERO ERRORS                           ');
  console.log('======================================================================');
}

testFrontendAndApi().catch((err) => {
  console.error('Audit Failure:', err.message);
  process.exit(1);
});
