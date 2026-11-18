import http from 'http';

function get(url) {
  return new Promise((resolve, reject) => {
    http.get(url, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, body: JSON.parse(data) });
        } catch (e) {
          resolve({ status: res.statusCode, body: data });
        }
      });
    }).on('error', reject);
  });
}

async function main() {
  const schemes = [
    { code: '122639', expectedAum: 145070.4975, expectedTer: 0.62, holdingsCount: 102 },
    { code: '118668', expectedAum: 50176.0139, expectedTer: 0.80, holdingsCount: 101 },
    { code: '118989', expectedAum: 101856.0604, expectedTer: 0.95, holdingsCount: 81 },
    { code: '119598', expectedAum: 52372.6813, expectedTer: 0.87, holdingsCount: 59 },
    { code: '119018', expectedAum: 37293.9508, expectedTer: 1.04, holdingsCount: 49 },
  ];

  console.log('=== VERIFYING FASTIFY API ENDPOINTS ===');
  for (const s of schemes) {
    const apiRes = await get(`http://127.0.0.1:5001/api/funds/${s.code}`);
    if (apiRes.status !== 200 || !apiRes.body.success) {
      throw new Error(`API failed for ${s.code} with status ${apiRes.status}`);
    }
    const f = apiRes.body.data.fund;
    const h = apiRes.body.data.holdings;
    
    console.log(`\nScheme ${s.code}:`);
    console.log(`  Name:           ${f.schemeName}`);
    console.log(`  Status:         ${f.portfolioStatus}`);
    console.log(`  Portfolio Date: ${f.portfolioDate}`);
    console.log(`  AUM (Cr):       ₹${f.aumCrores} (Expected: ₹${s.expectedAum})`);
    console.log(`  TER (%):        ${f.expenseRatio}% (Expected: ${s.expectedTer}%)`);
    console.log(`  Fund Manager:   ${f.fundManager}`);
    console.log(`  Benchmark:      ${f.benchmark}`);
    console.log(`  Exit Load:      ${f.exitLoad}`);
    console.log(`  Turnover Ratio: ${f.turnoverRatio !== null ? `${f.turnoverRatio}%` : 'null (Awaiting factsheet)'}`);
    console.log(`  Holdings Count: ${h.length} (Expected: ${s.holdingsCount})`);

    if (f.portfolioStatus !== 'PORTFOLIO_VERIFIED') throw new Error(`Wrong status for ${s.code}`);
    if (h.length !== s.holdingsCount) throw new Error(`Holdings count mismatch for ${s.code}`);
    if (f.expenseRatio !== s.expectedTer) throw new Error(`TER mismatch for ${s.code}`);
  }

  console.log('\n=== VERIFYING FRONTEND VITE DEV SERVER (PORT 5173) ===');
  for (const s of schemes) {
    const uiRes = await get(`http://127.0.0.1:5173/funds/${s.code}`);
    console.log(`Frontend route /funds/${s.code}: HTTP status ${uiRes.status}`);
    if (uiRes.status !== 200) {
      throw new Error(`Frontend returned HTTP ${uiRes.status} for /funds/${s.code}`);
    }
  }

  console.log('\n>>> ALL 5 SCHEMES FULLY VERIFIED ON API AND FRONTEND <<<');
}

main().catch(console.error);
