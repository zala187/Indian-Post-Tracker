const http = require('http');
const assert = require('assert');

function fetchJson(url) {
  return new Promise((resolve, reject) => {
    http.get(url, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, body: JSON.parse(data) });
        } catch (e) {
          resolve({ status: res.statusCode, raw: data });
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

async function runTests() {
  console.log('='.repeat(70));
  console.log('TASK 3: SECURITY MAPPING & CROSS-HOLDING VERIFICATION SUITE');
  console.log('='.repeat(70) + '\n');

  let passed = 0;
  let total = 0;

  function test(desc, fn) {
    total++;
    try {
      fn();
      console.log(`  ✓ PASS: ${desc}`);
      passed++;
    } catch (err) {
      console.error(`  ✗ FAIL: ${desc} - ${err.message}`);
    }
  }

  // 1. GET /api/securities (Listing, Search, Filter, Sort, Pagination)
  console.log('[1/4] Testing GET /api/securities...');
  const listRes = await fetchJson('http://127.0.0.1:5001/api/securities');
  test('GET /api/securities returns HTTP 200', () => assert.strictEqual(listRes.status, 200));
  test('Response contains success: true', () => assert.strictEqual(listRes.body.success, true));
  test('Returns 25 securities on default page', () => assert.strictEqual(listRes.body.data.length, 25));
  test('Total securities count is >= 600', () => assert.ok(listRes.body.pagination.total >= 600));

  // Search by stock name
  const searchNameRes = await fetchJson('http://127.0.0.1:5001/api/securities?search=HDFC%20Bank');
  test('Search by name "HDFC Bank" returns matching securities', () => {
    assert.strictEqual(searchNameRes.status, 200);
    assert.ok(searchNameRes.body.data.some(s => s.isin === 'INE040A01034'));
  });

  // Search by ticker
  const searchTickerRes = await fetchJson('http://127.0.0.1:5001/api/securities?search=RELIANCE');
  test('Search by ticker "RELIANCE" returns matching security', () => {
    assert.strictEqual(searchTickerRes.status, 200);
    assert.ok(searchTickerRes.body.data.some(s => s.ticker === 'RELIANCE' && s.isin === 'INE002A01018'));
  });

  // Filter by asset_type=DEBT
  const debtFilterRes = await fetchJson('http://127.0.0.1:5001/api/securities?asset_type=DEBT');
  test('Filter by asset_type=DEBT returns only debt securities', () => {
    assert.strictEqual(debtFilterRes.status, 200);
    assert.ok(debtFilterRes.body.data.every(s => s.assetType === 'DEBT'));
  });

  // Sort by funds_count desc
  const sortFundsRes = await fetchJson('http://127.0.0.1:5001/api/securities?sort_by=funds_count&sort_order=desc');
  test('Sort by funds_count DESC puts top cross-held securities first', () => {
    assert.strictEqual(sortFundsRes.status, 200);
    const top = sortFundsRes.body.data[0];
    assert.ok(top.fundsCount >= 9, `Top security held in ${top.fundsCount} funds`);
  });

  // 2. GET /api/securities/:isin (Cross-Holding Intelligence)
  console.log('\n[2/4] Testing GET /api/securities/:isin Details & Provenance...');
  const hdfcRes = await fetchJson('http://127.0.0.1:5001/api/securities/INE040A01034');
  test('GET /api/securities/INE040A01034 returns HTTP 200', () => assert.strictEqual(hdfcRes.status, 200));
  test('Security name is "HDFC Bank Limited"', () => assert.strictEqual(hdfcRes.body.data.security.name, 'HDFC Bank Limited'));
  test('Security has verified NSE ticker "HDFCBANK"', () => assert.strictEqual(hdfcRes.body.data.security.ticker, 'HDFCBANK'));
  test('Security sector is "Banks"', () => assert.strictEqual(hdfcRes.body.data.security.sector, 'Banks'));
  test('Security includes dataAvailability provenance', () => {
    const da = hdfcRes.body.data.security.dataAvailability;
    assert.ok(da !== undefined);
    assert.strictEqual(da.hasTicker, true);
    assert.strictEqual(da.isIsinStandard, true);
  });
  test('Summary includes totalMarketValueCrores', () => {
    const summary = hdfcRes.body.data.summary;
    assert.ok(summary.totalMarketValueCrores > 0);
    assert.strictEqual(summary.portfolioMonth, '2026-09-30');
  });
  test('All holdingFunds have marketValueCrores and percentageOfNav', () => {
    const funds = hdfcRes.body.data.holdingFunds;
    assert.ok(funds.length >= 10, `Held in ${funds.length} funds`);
    assert.ok(funds.every(f => f.marketValueCrores > 0 && f.percentageOfNav > 0));
    assert.ok(funds.every(f => f.portfolioMonth === '2026-09-30'));
  });

  // 3. Asset Type Identification & Input Validation
  console.log('\n[3/4] Testing Asset Type Identification & Error Handling...');
  // Reclassified debt instrument
  const debtSecRes = await fetchJson('http://127.0.0.1:5001/api/securities/IN002025Z294');
  test('Reclassified Treasury Bill IN002025Z294 is AssetType DEBT', () => {
    assert.strictEqual(debtSecRes.status, 200);
    assert.strictEqual(debtSecRes.body.data.security.assetType, 'DEBT');
  });

  // Cash equivalent
  const cashRes = await fetchJson('http://127.0.0.1:5001/api/securities/SYN-TREPS-MKT');
  test('TREPS security is AssetType CASH_EQUIVALENT', () => {
    assert.strictEqual(cashRes.status, 200);
    assert.strictEqual(cashRes.body.data.security.assetType, 'CASH_EQUIVALENT');
  });

  // FoF Unit
  const fofRes = await fetchJson('http://127.0.0.1:5001/api/securities/INF879O01068');
  test('Underlying fund INF879O01068 is AssetType MUTUAL_FUND_UNIT', () => {
    assert.strictEqual(fofRes.status, 200);
    assert.strictEqual(fofRes.body.data.security.assetType, 'MUTUAL_FUND_UNIT');
  });

  // Invalid ISIN format
  const invalidRes = await fetchJson('http://127.0.0.1:5001/api/securities/INVALID!@#$');
  test('Invalid ISIN syntax returns HTTP 400 INVALID_ISIN_FORMAT', () => {
    assert.strictEqual(invalidRes.status, 400);
    assert.strictEqual(invalidRes.body.error.code, 'INVALID_ISIN_FORMAT');
  });

  // Unknown ISIN
  const unknownRes = await fetchJson('http://127.0.0.1:5001/api/securities/INE000000000');
  test('Unknown ISIN returns HTTP 404 SECURITY_NOT_FOUND', () => {
    assert.strictEqual(unknownRes.status, 404);
    assert.strictEqual(unknownRes.body.error.code, 'SECURITY_NOT_FOUND');
  });

  // 4. Frontend Route Verification
  console.log('\n[4/4] Testing Frontend Routes on Vite...');
  const uiExplorer = await fetchStatus('http://127.0.0.1:5173/securities');
  test('Vite serves /securities (Stock Cross-Holdings Explorer) successfully (HTTP 200)', () => {
    assert.strictEqual(uiExplorer, 200);
  });

  const uiDetail = await fetchStatus('http://127.0.0.1:5173/securities/INE040A01034');
  test('Vite serves /securities/INE040A01034 (HDFC Bank Detail) successfully (HTTP 200)', () => {
    assert.strictEqual(uiDetail, 200);
  });

  console.log('\n' + '='.repeat(70));
  console.log(`TASK 3 TEST SUMMARY: Total: ${total} | Passed: ${passed} | Failed: ${total - passed}`);
  console.log('='.repeat(70));

  if (passed !== total) {
    process.exit(1);
  }
}

runTests().catch(err => {
  console.error(err);
  process.exit(1);
});
