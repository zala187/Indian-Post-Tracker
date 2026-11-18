const http = require('http');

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

async function verifyScheme(code) {
  const url = `http://127.0.0.1:5001/api/funds/${code}`;
  const res = await get(url);
  if (res.status !== 200 || !res.body.success) {
    console.error(`FAILED: ${code} returned status ${res.status}:`, res.body);
    return false;
  }
  const f = res.body.data.fund;
  const holdings = res.body.data.holdings;
  const alloc = res.body.data.allocationSummary || [];

  console.log(`\n============================================================`);
  console.log(`API Verified: Scheme ${code} (ID: ${f.id})`);
  console.log(`  Name:           ${f.schemeName}`);
  console.log(`  AMC:            ${f.amc?.name}`);
  console.log(`  Plan / Option:  ${f.planType} / ${f.optionType}`);
  console.log(`  Status:         ${f.portfolioStatus}`);
  console.log(`  AUM (Cr):       ₹${f.aumCrores} Cr`);
  console.log(`  TER (%):        ${f.expenseRatio}%`);
  console.log(`  Fund Manager:   ${f.fundManager}`);
  console.log(`  Benchmark:      ${f.benchmark}`);
  console.log(`  Exit Load:      ${f.exitLoad}`);
  console.log(`  Holdings:       ${holdings.length} items`);
  console.log(`  Asset Alloc:    ${alloc.map(a => `${a.label} (${a.percentageOfNav}%)`).join(', ')}`);
  return true;
}

async function main() {
  const codes = ['122639', '118668', '118989', '119598', '119018'];
  let allOk = true;
  for (const c of codes) {
    const ok = await verifyScheme(c);
    if (!ok) allOk = false;
  }
  if (!allOk) process.exit(1);
  console.log('\n>>> ALL 5 TARGET SCHEMES FULLY VERIFIED ON API <<<');
}

main().catch(console.error);
