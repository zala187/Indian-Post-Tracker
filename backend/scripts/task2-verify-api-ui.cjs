const http = require('http');

const codes = [
  '147481', '143269', '148958', '119727', '119721',
  '118778', '118650', '118759', '119133', '141808'
];

function fetchJson(url) {
  return new Promise((resolve, reject) => {
    http.get(url, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          if (res.statusCode >= 400) {
            reject(new Error(`HTTP ${res.statusCode}: ${data}`));
          } else {
            resolve({ status: res.statusCode, body: JSON.parse(data) });
          }
        } catch (e) {
          reject(e);
        }
      });
    }).on('error', reject);
  });
}

function fetchStatus(url) {
  return new Promise((resolve, reject) => {
    http.get(url, (res) => {
      res.resume();
      resolve(res.statusCode);
    }).on('error', reject);
  });
}

async function main() {
  console.log('=== VERIFYING API AND FRONTEND FOR 10 EXPANDED SCHEMES ===\n');

  let apiPassed = 0;
  let uiPassed = 0;

  for (const code of codes) {
    const apiUrl = `http://127.0.0.1:5001/api/funds/${code}`;
    const uiUrl = `http://127.0.0.1:5173/funds/${code}`;

    try {
      const apiRes = await fetchJson(apiUrl);
      const data = apiRes.body.data || apiRes.body;
      const f = data.fund || data;
      const holdingsCount = (data.holdings || []).length;

      console.log(`[API 200] Code ${code}: ${f.schemeName}`);
      console.log(`          AUM: ₹${f.aumCrores} Cr | TER: ${f.expenseRatio}% | Manager: ${f.fundManager}`);
      console.log(`          Benchmark: ${f.benchmark} | Holdings: ${holdingsCount} items`);
      apiPassed++;
    } catch (err) {
      console.error(`[API FAIL] Code ${code}: ${err.message}`);
    }

    try {
      const uiStatus = await fetchStatus(uiUrl);
      if (uiStatus === 200) {
        console.log(`[UI 200]  Code ${code}: Vite route rendered successfully (HTTP 200)`);
        uiPassed++;
      } else {
        console.warn(`[UI WARN] Code ${code}: HTTP ${uiStatus}`);
      }
    } catch (err) {
      console.error(`[UI FAIL] Code ${code}: ${err.message}`);
    }
    console.log('');
  }

  console.log(`Summary: API Passed ${apiPassed}/${codes.length}, UI Passed ${uiPassed}/${codes.length}`);
  if (apiPassed !== codes.length || uiPassed !== codes.length) {
    process.exit(1);
  }
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
