const assert = require('assert');
const { buildApp } = require('../backend/src/app.js');

async function runSafetyReviewTests() {
  console.log('======================================================================');
  console.log('   TASK 28A: FINAL CODE SAFETY & VERIFICATION REVIEW (READ-ONLY)      ');
  console.log('======================================================================\n');

  const app = await buildApp({ logger: false });

  // -------------------------------------------------------------------
  // 1. App.js Custom JSON Content-Type Parser Safety
  // -------------------------------------------------------------------
  console.log('[Test 1] Reviewing backend/src/app.js JSON Content-Type Parser...');

  // Test 1.1: Valid JSON body
  const resValid = await app.inject({
    method: 'POST',
    url: '/api/sync-logs/retry',
    headers: { 'content-type': 'application/json' },
    payload: JSON.stringify({ mode: 'dry_run_assessment' }),
  });
  assert.strictEqual(resValid.statusCode, 200, `Valid JSON must return 200, got ${resValid.statusCode}`);
  const bodyValid = JSON.parse(resValid.body);
  assert.strictEqual(bodyValid.success, true);
  console.log('  ✓ PASS: Valid JSON body parsed successfully (Status 200)');

  // Test 1.2: Empty JSON body (the Fastify 5 bugfix)
  const resEmpty = await app.inject({
    method: 'POST',
    url: '/api/sync-logs/retry',
    headers: { 'content-type': 'application/json' },
    payload: '',
  });
  assert.strictEqual(resEmpty.statusCode, 200, `Empty body with Content-Type application/json must return 200, got ${resEmpty.statusCode}`);
  const bodyEmpty = JSON.parse(resEmpty.body);
  assert.strictEqual(bodyEmpty.success, true);
  console.log('  ✓ PASS: Empty string body with application/json parsed safely as {} without FST_ERR_CTP_EMPTY_JSON_BODY');

  // Test 1.3: Malformed JSON body
  const resMalformed = await app.inject({
    method: 'POST',
    url: '/api/sync-logs/retry',
    headers: { 'content-type': 'application/json' },
    payload: '{ malformed: json: missing: quotes }',
  });
  assert.strictEqual(resMalformed.statusCode, 400, `Malformed JSON must return 400, got ${resMalformed.statusCode}`);
  console.log('  ✓ PASS: Malformed JSON payload correctly rejected with HTTP 400 Bad Request');

  // Test 1.4: Existing API routes unaffected
  const resHealth = await app.inject({ method: 'GET', url: '/api/health' });
  assert.strictEqual(resHealth.statusCode, 200);
  const resSec = await app.inject({ method: 'GET', url: '/api/securities/INE040A01034' });
  assert.strictEqual(resSec.statusCode, 200);
  const resSync = await app.inject({ method: 'GET', url: '/api/sync-logs/summary' });
  assert.strictEqual(resSync.statusCode, 200);
  console.log('  ✓ PASS: Existing core routes (health, securities, sync-logs/summary) 100% unaffected');

  // -------------------------------------------------------------------
  // 2. FundService.js getFamilyAumOrderedIds() Rigorous Verification
  // -------------------------------------------------------------------
  console.log('\n[Test 2] Reviewing backend/src/services/fundService.js getFamilyAumOrderedIds()...');

  // Test 2.1: Pagination & Disjoint sets
  const resPage1 = await app.inject({
    method: 'GET',
    url: '/api/funds?sort_by=family_aum&sort_order=desc&page=1&limit=20',
  });
  assert.strictEqual(resPage1.statusCode, 200);
  const page1Funds = JSON.parse(resPage1.body).data;
  assert.strictEqual(page1Funds.length, 20);

  const resPage2 = await app.inject({
    method: 'GET',
    url: '/api/funds?sort_by=family_aum&sort_order=desc&page=2&limit=20',
  });
  assert.strictEqual(resPage2.statusCode, 200);
  const page2Funds = JSON.parse(resPage2.body).data;
  assert.strictEqual(page2Funds.length, 20);

  // Check unique IDs on page 1
  const page1Ids = page1Funds.map(f => f.id);
  const page1Set = new Set(page1Ids);
  assert.strictEqual(page1Set.size, page1Ids.length, 'Page 1 must contain 100% unique scheme IDs');

  // Check disjoint sets between Page 1 and Page 2
  const page2Ids = page2Funds.map(f => f.id);
  const overlap = page2Ids.filter(id => page1Set.has(id));
  assert.strictEqual(overlap.length, 0, `Page 1 and Page 2 must be strictly disjoint, overlap: ${overlap}`);
  console.log(`  ✓ PASS: Pagination verified: Page 1 (${page1Ids.length}) and Page 2 (${page2Ids.length}) have 0 overlapping schemes`);

  // Test 2.2: Ordering monotonicity (DESC)
  for (let i = 0; i < page1Funds.length - 1; i++) {
    const aumA = page1Funds[i].familyAumCrores ?? page1Funds[i].aumCrores;
    const aumB = page1Funds[i + 1].familyAumCrores ?? page1Funds[i + 1].aumCrores;
    assert(aumA >= aumB, `DESC order violated at index ${i}: ${aumA} < ${aumB}`);
  }
  console.log('  ✓ PASS: DESC order monotonicity strictly verified across Page 1 schemes');

  // Test 2.3: Ordering monotonicity (ASC)
  const resAsc = await app.inject({
    method: 'GET',
    url: '/api/funds?sort_by=family_aum&sort_order=asc&page=1&limit=20',
  });
  assert.strictEqual(resAsc.statusCode, 200);
  const ascFunds = JSON.parse(resAsc.body).data;
  assert.strictEqual(ascFunds.length, 20);
  for (let i = 0; i < ascFunds.length - 1; i++) {
    const aumA = ascFunds[i].familyAumCrores ?? ascFunds[i].aumCrores;
    const aumB = ascFunds[i + 1].familyAumCrores ?? ascFunds[i + 1].aumCrores;
    assert(aumA <= aumB, `ASC order violated at index ${i}: ${aumA} > ${aumB}`);
  }
  console.log('  ✓ PASS: ASC order monotonicity strictly verified across Page 1 schemes');

  // Test 2.4: NULL handling (NULLS LAST)
  // Check the last page of ASC to confirm NULL AUM schemes appear at the end
  const resAscLast = await app.inject({
    method: 'GET',
    url: '/api/funds?sort_by=family_aum&sort_order=asc&page=578&limit=25',
  });
  assert.strictEqual(resAscLast.statusCode, 200);
  const ascLastFunds = JSON.parse(resAscLast.body).data;
  assert(ascLastFunds.length > 0);
  const lastFund = ascLastFunds[ascLastFunds.length - 1];
  assert.strictEqual(lastFund.familyAumCrores, null, 'Unverified funds without AUM must be placed last with null familyAumCrores');
  console.log(`  ✓ PASS: NULL handling verified: Schemes without AUM placed at the end (Page 578 last fund: "${lastFund.schemeName}", familyAum: null)`);

  // Test 2.5: Companion scheme group integrity
  const resBaroda = await app.inject({
    method: 'GET',
    url: '/api/funds?search=Baroda%20BNP%20Paribas%20Large%20and%20Mid%20Cap%20fund&sort_by=family_aum&sort_order=desc',
  });
  assert.strictEqual(resBaroda.statusCode, 200);
  const barodaFunds = JSON.parse(resBaroda.body).data;
  assert.strictEqual(barodaFunds.length, 4);
  const distinctCodes = new Set(barodaFunds.map(f => f.schemeCode));
  assert.strictEqual(distinctCodes.size, 4, 'Must have 4 distinct scheme codes');
  for (const b of barodaFunds) {
    assert.strictEqual(b.familyAumCrores, 1762.3672, 'Shared family corpus must be 1762.3672');
  }
  console.log('  ✓ PASS: Companion schemes grouped together with identical family corpus (1762.3672 Cr) and 0 duplicates');

  // Test 2.6: Filter combination with family_aum sort
  const resFiltered = await app.inject({
    method: 'GET',
    url: '/api/funds?category=Equity&min_aum=50000&sort_by=family_aum&sort_order=desc&limit=10',
  });
  assert.strictEqual(resFiltered.statusCode, 200);
  const filteredFunds = JSON.parse(resFiltered.body).data;
  assert(filteredFunds.length > 0);
  for (const f of filteredFunds) {
    assert(f.category.includes('Equity'), 'Category must be Equity');
    assert((f.familyAumCrores ?? f.aumCrores) >= 50000, 'AUM must be >= 50,000 Cr');
  }
  console.log(`  ✓ PASS: Multi-filter query (category=Equity, min_aum=50000) with family_aum sort returned ${filteredFunds.length} valid mega-cap schemes`);

  // -------------------------------------------------------------------
  // 3. Funds.js Whitelist and Parameter Validation
  // -------------------------------------------------------------------
  console.log('\n[Test 3] Reviewing backend/src/routes/funds.js parameter validation...');

  // Test 3.1: Valid sort_by values
  for (const col of ['family_aum', 'aum', 'expense_ratio', 'name', 'nav', 'code']) {
    const resCol = await app.inject({
      method: 'GET',
      url: `/api/funds?sort_by=${col}&limit=1`,
    });
    assert.strictEqual(resCol.statusCode, 200, `sort_by=${col} must be accepted`);
  }
  console.log('  ✓ PASS: All 6 whitelisted sort columns (family_aum, aum, expense_ratio, name, nav, code) return HTTP 200');

  // Test 3.2: Invalid sort_by rejected
  const resBadCol = await app.inject({
    method: 'GET',
    url: '/api/funds?sort_by=invalid_column_name',
  });
  assert.strictEqual(resBadCol.statusCode, 400);
  const badBody = JSON.parse(resBadCol.body);
  assert(badBody.error.message.includes('Invalid \'sort_by\' parameter'));
  console.log('  ✓ PASS: Unwhitelisted sort_by correctly rejected with HTTP 400 Bad Request');

  // Test 3.3: FoF ISIN parameter resolution
  const resFof = await app.inject({
    method: 'GET',
    url: '/api/funds/INF879O01068',
  });
  assert.strictEqual(resFof.statusCode, 200);
  const fofBody = JSON.parse(resFof.body);
  assert.strictEqual(fofBody.data.fund.isin, 'INF879O01068');
  assert.strictEqual(fofBody.data.fund.schemeCode, '143269');
  console.log('  ✓ PASS: GET /api/funds/INF879O01068 resolves to Parag Parikh Liquid Fund (AMFI: 143269)');

  await app.close();
  console.log('\n======================================================================');
  console.log('>>> ALL TASK 28A FINAL SAFETY REVIEW CHECKS PASSED SUCCESSFULLY! <<<');
  console.log('======================================================================');
}

runSafetyReviewTests().catch(err => {
  console.error('Safety Review Test Suite Failed:', err);
  process.exit(1);
});
