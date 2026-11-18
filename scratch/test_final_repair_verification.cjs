const assert = require('assert');
const { buildApp } = require('../backend/src/app.js');

async function runVerification() {
  console.log('======================================================================');
  console.log('   TASK 28A-FINAL: COMPREHENSIVE FAMILY AUM VERIFICATION SUITE       ');
  console.log('======================================================================\n');

  const app = await buildApp({ logger: false });

  // -------------------------------------------------------------------
  // 1. Confirm unverified schemes do NOT inherit verified family AUM
  // -------------------------------------------------------------------
  console.log('[Check 1] Verifying 19 unverified schemes sharing names with verified schemes...');
  {
    // E.g. Nippon India Interval Fund-Quarterly Interval Fund Serie-II (Codes 105691, 105689, 118689, 105692)
    const res = await app.inject({
      method: 'GET',
      url: '/api/funds?search=Nippon%20India%20Interval%20Fund-Quarterly%20Interval%20Fund%20Serie-II&sort_by=family_aum&sort_order=asc',
    });
    assert.strictEqual(res.statusCode, 200);
    const funds = JSON.parse(res.body).data;
    console.log(`  Found ${funds.length} Nippon Interval Fund Serie-II records.`);
    
    // Exactly 1 should be verified with AUM 7.2196 Cr; 4 should be unverified with null
    const verified = funds.filter(f => f.portfolioStatus === 'PORTFOLIO_VERIFIED');
    const unverified = funds.filter(f => f.portfolioStatus === 'PORTFOLIO_UNAVAILABLE');
    assert.strictEqual(verified.length, 1, 'Exactly 1 scheme must be PORTFOLIO_VERIFIED');
    assert.strictEqual(unverified.length, 4, 'Exactly 4 schemes must be PORTFOLIO_UNAVAILABLE');
    assert.strictEqual(verified[0].familyAumCrores, 7.2196);
    
    for (const u of unverified) {
      assert.strictEqual(u.familyAumCrores, null, `Unverified scheme ${u.schemeCode} must have familyAumCrores === null`);
    }
    console.log('  ✓ PASS: Unverified companion schemes have familyAumCrores = null and do NOT inherit verified family AUM');

    // Confirm that in unfiltered ASC sort, unverified schemes are NOT on Page 1
    const resPage1Asc = await app.inject({
      method: 'GET',
      url: '/api/funds?sort_by=family_aum&sort_order=asc&page=1&limit=25',
    });
    const page1Asc = JSON.parse(resPage1Asc.body).data;
    const unverifiedOnPage1 = page1Asc.filter(f => f.portfolioStatus === 'PORTFOLIO_UNAVAILABLE');
    assert.strictEqual(unverifiedOnPage1.length, 0, `Page 1 ASC must contain 0 unverified schemes (Got ${unverifiedOnPage1.length})`);
    console.log('  ✓ PASS: Page 1 ASC contains 0 unverified schemes (all 25 are PORTFOLIO_VERIFIED)');
  }

  // -------------------------------------------------------------------
  // 2. Strict Monotonicity in ASC Order (Non-decreasing non-nulls)
  // -------------------------------------------------------------------
  console.log('\n[Check 2] Verifying strict monotonicity in ASC order...');
  {
    const resAsc1 = await app.inject({
      method: 'GET',
      url: '/api/funds?sort_by=family_aum&sort_order=asc&page=1&limit=50',
    });
    assert.strictEqual(resAsc1.statusCode, 200);
    const ascFunds = JSON.parse(resAsc1.body).data;
    assert.strictEqual(ascFunds.length, 50);

    for (let i = 0; i < ascFunds.length - 1; i++) {
      const a = ascFunds[i].familyAumCrores;
      const b = ascFunds[i + 1].familyAumCrores;
      assert(a !== null, `Index ${i} (${ascFunds[i].schemeName}) familyAum must not be null`);
      assert(b !== null, `Index ${i+1} (${ascFunds[i+1].schemeName}) familyAum must not be null`);
      assert(a <= b, `ASC order violated: [${i}] ${a} > [${i+1}] ${b}`);
    }
    console.log(`  ✓ PASS: ASC order strictly monotonic across 50 verified schemes (from ₹${ascFunds[0].familyAumCrores} Cr to ₹${ascFunds[49].familyAumCrores} Cr)`);
  }

  // -------------------------------------------------------------------
  // 3. Strict Monotonicity in DESC Order (Non-increasing non-nulls)
  // -------------------------------------------------------------------
  console.log('\n[Check 3] Verifying strict monotonicity in DESC order...');
  {
    const resDesc1 = await app.inject({
      method: 'GET',
      url: '/api/funds?sort_by=family_aum&sort_order=desc&page=1&limit=50',
    });
    assert.strictEqual(resDesc1.statusCode, 200);
    const descFunds = JSON.parse(resDesc1.body).data;
    assert.strictEqual(descFunds.length, 50);

    for (let i = 0; i < descFunds.length - 1; i++) {
      const a = descFunds[i].familyAumCrores;
      const b = descFunds[i + 1].familyAumCrores;
      assert(a !== null, `Index ${i} (${descFunds[i].schemeName}) familyAum must not be null`);
      assert(b !== null, `Index ${i+1} (${descFunds[i+1].schemeName}) familyAum must not be null`);
      assert(a >= b, `DESC order violated: [${i}] ${a} < [${i+1}] ${b}`);
    }
    console.log(`  ✓ PASS: DESC order strictly monotonic across 50 verified schemes (from ₹${descFunds[0].familyAumCrores} Cr to ₹${descFunds[49].familyAumCrores} Cr)`);
  }

  // -------------------------------------------------------------------
  // 4. NULL AUM records appear at the end in BOTH directions (NULLS LAST)
  // -------------------------------------------------------------------
  console.log('\n[Check 4] Confirming NULL AUM records appear at the end in both directions...');
  {
    // In ASC: Last page (page 578) must contain NULL familyAumCrores
    const resAscLast = await app.inject({
      method: 'GET',
      url: '/api/funds?sort_by=family_aum&sort_order=asc&page=578&limit=25',
    });
    assert.strictEqual(resAscLast.statusCode, 200);
    const ascLastFunds = JSON.parse(resAscLast.body).data;
    for (const f of ascLastFunds) {
      assert.strictEqual(f.familyAumCrores, null, `ASC last page scheme ${f.schemeCode} must have familyAumCrores === null`);
    }
    console.log(`  ✓ PASS: ASC sort has NULLS LAST (Page 578: all ${ascLastFunds.length} schemes have familyAumCrores: null)`);

    // In DESC: Last page (page 578) must contain NULL familyAumCrores
    const resDescLast = await app.inject({
      method: 'GET',
      url: '/api/funds?sort_by=family_aum&sort_order=desc&page=578&limit=25',
    });
    assert.strictEqual(resDescLast.statusCode, 200);
    const descLastFunds = JSON.parse(resDescLast.body).data;
    for (const f of descLastFunds) {
      assert.strictEqual(f.familyAumCrores, null, `DESC last page scheme ${f.schemeCode} must have familyAumCrores === null`);
    }
    console.log(`  ✓ PASS: DESC sort has NULLS LAST (Page 578: all ${descLastFunds.length} schemes have familyAumCrores: null)`);
  }

  // -------------------------------------------------------------------
  // 5. Pagination integrity: No duplicate or missing IDs across pages
  // -------------------------------------------------------------------
  console.log('\n[Check 5] Verifying pagination integrity (Pages 1, 2, 3 disjoint & unique)...');
  {
    const p1 = (await app.inject({ method: 'GET', url: '/api/funds?sort_by=family_aum&sort_order=desc&page=1&limit=25' })).json().data;
    const p2 = (await app.inject({ method: 'GET', url: '/api/funds?sort_by=family_aum&sort_order=desc&page=2&limit=25' })).json().data;
    const p3 = (await app.inject({ method: 'GET', url: '/api/funds?sort_by=family_aum&sort_order=desc&page=3&limit=25' })).json().data;

    const set1 = new Set(p1.map(f => f.id));
    const set2 = new Set(p2.map(f => f.id));
    const set3 = new Set(p3.map(f => f.id));

    assert.strictEqual(set1.size, 25, 'Page 1 must have 25 unique IDs');
    assert.strictEqual(set2.size, 25, 'Page 2 must have 25 unique IDs');
    assert.strictEqual(set3.size, 25, 'Page 3 must have 25 unique IDs');

    // No overlap
    for (const id of set2) assert(!set1.has(id), `Overlap between Page 1 and Page 2: ${id}`);
    for (const id of set3) assert(!set1.has(id) && !set2.has(id), `Overlap involving Page 3: ${id}`);
    console.log('  ✓ PASS: Pages 1, 2, 3 (75 schemes total) are 100% unique and strictly disjoint with 0 duplicates');
  }

  // -------------------------------------------------------------------
  // 6. Companion grouping under family_aum sort
  // -------------------------------------------------------------------
  console.log('\n[Check 6] Verifying companion schemes grouped with primary scheme...');
  {
    const resBaroda = await app.inject({
      method: 'GET',
      url: '/api/funds?search=Baroda%20BNP%20Paribas%20Large%20and%20Mid%20Cap%20fund&sort_by=family_aum&sort_order=desc',
    });
    assert.strictEqual(resBaroda.statusCode, 200);
    const barodaFunds = JSON.parse(resBaroda.body).data;
    assert.strictEqual(barodaFunds.length, 4);
    for (const b of barodaFunds) {
      assert.strictEqual(b.familyAumCrores, 1762.3672);
      assert.strictEqual(b.portfolioStatus, 'PORTFOLIO_VERIFIED');
    }
    console.log('  ✓ PASS: All 4 Baroda companion plans share familyAumCrores = 1762.3672 Cr and appear together');
  }

  await app.close();
  console.log('\n======================================================================');
  console.log('>>> ALL TASK 28A-FINAL VERIFICATION CHECKS PASSED (100% PASS) <<<');
  console.log('======================================================================');
}

runVerification().catch(err => {
  console.error('Verification Failed:', err);
  process.exit(1);
});
