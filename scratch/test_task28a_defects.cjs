const assert = require('assert');
const { buildApp } = require('../backend/src/app.js');

async function runTests() {
  console.log('======================================================================');
  console.log('       TASK 28A: DEFECT REPAIR VERIFICATION TEST SUITE               ');
  console.log('======================================================================\n');

  const app = await buildApp({ logger: false });

  // -------------------------------------------------------------
  // Defect 1: FoF ISIN Navigation (REQ-25)
  // -------------------------------------------------------------
  console.log('[Defect 1] Testing /api/funds lookup by ISIN (INF879O01068)...');
  {
    const res = await app.inject({
      method: 'GET',
      url: '/api/funds/INF879O01068',
    });
    assert.strictEqual(res.statusCode, 200, `Expected 200, got ${res.statusCode}: ${res.body}`);
    const body = JSON.parse(res.body);
    assert.strictEqual(body.success, true);
    assert.strictEqual(body.data.fund.isin, 'INF879O01068');
    assert.strictEqual(body.data.fund.schemeCode, '143269');
    assert(body.data.fund.schemeName.includes('Parag Parikh Liquid Fund'), 'Name should match Parag Parikh Liquid Fund');
    console.log(`  ✓ PASS: GET /api/funds/INF879O01068 resolved to "${body.data.fund.schemeName}" (AMFI: ${body.data.fund.schemeCode})`);

    // Verify existing ID and schemeCode lookups still work
    const resId = await app.inject({ method: 'GET', url: '/api/funds/1' });
    assert.strictEqual(resId.statusCode, 200);
    const bodyId = JSON.parse(resId.body);
    assert.strictEqual(bodyId.data.fund.id, 1);
    console.log(`  ✓ PASS: GET /api/funds/1 preserved primary key lookup`);

    const resCode = await app.inject({ method: 'GET', url: '/api/funds/122639' });
    assert.strictEqual(resCode.statusCode, 200);
    const bodyCode = JSON.parse(resCode.body);
    assert.strictEqual(bodyCode.data.fund.schemeCode, '122639');
    console.log(`  ✓ PASS: GET /api/funds/122639 preserved AMFI schemeCode lookup`);
  }

  // -------------------------------------------------------------
  // Defect 2: Retry Failed Funds (REQ-32)
  // -------------------------------------------------------------
  console.log('\n[Defect 2] Testing POST /api/sync-logs/retry empty body handling...');
  {
    // 1. With Content-Type: application/json and empty string payload
    const res1 = await app.inject({
      method: 'POST',
      url: '/api/sync-logs/retry',
      headers: {
        'content-type': 'application/json',
      },
      payload: '',
    });
    assert.strictEqual(res1.statusCode, 200, `Expected 200, got ${res1.statusCode}: ${res1.body}`);
    const body1 = JSON.parse(res1.body);
    assert.strictEqual(body1.success, true);
    assert(body1.data.status, 'Should return status field');
    console.log(`  ✓ PASS: Empty body with Content-Type: application/json returned 200 (${body1.data.status})`);

    // 2. With Content-Type: application/json and {} payload
    const res2 = await app.inject({
      method: 'POST',
      url: '/api/sync-logs/retry',
      headers: {
        'content-type': 'application/json',
      },
      payload: '{}',
    });
    assert.strictEqual(res2.statusCode, 200);
    const body2 = JSON.parse(res2.body);
    assert.strictEqual(body2.success, true);
    console.log(`  ✓ PASS: Payload "{}" with Content-Type: application/json returned 200`);

    // 3. No Content-Type and no payload
    const res3 = await app.inject({
      method: 'POST',
      url: '/api/sync-logs/retry',
    });
    assert.strictEqual(res3.statusCode, 200);
    const body3 = JSON.parse(res3.body);
    assert.strictEqual(body3.success, true);
    console.log(`  ✓ PASS: POST without headers or body returned 200`);
  }

  // -------------------------------------------------------------
  // Defect 3: Family AUM Sorting (REQ-16)
  // -------------------------------------------------------------
  console.log('\n[Defect 3] Testing /api/funds sorting by family_aum...');
  {
    // 1. DESC sort
    const resDesc = await app.inject({
      method: 'GET',
      url: '/api/funds?sort_by=family_aum&sort_order=desc&limit=25',
    });
    assert.strictEqual(resDesc.statusCode, 200, `Expected 200, got ${resDesc.statusCode}: ${resDesc.body}`);
    const bodyDesc = JSON.parse(resDesc.body);
    assert.strictEqual(bodyDesc.success, true);
    assert.strictEqual(bodyDesc.data.length, 25);
    const f1 = bodyDesc.data[0];
    const f2 = bodyDesc.data[1];
    const aum1 = f1.familyAumCrores ?? f1.aumCrores;
    const aum2 = f2.familyAumCrores ?? f2.aumCrores;
    assert(aum1 >= aum2, `DESC sort order: ${aum1} >= ${aum2}`);
    console.log(`  ✓ PASS: sort_by=family_aum&sort_order=desc verified (#1 ${f1.schemeName}: ₹${aum1} Cr >= #2 ${f2.schemeName}: ₹${aum2} Cr)`);

    // 2. ASC sort
    const resAsc = await app.inject({
      method: 'GET',
      url: '/api/funds?sort_by=family_aum&sort_order=asc&limit=25',
    });
    assert.strictEqual(resAsc.statusCode, 200, `Expected 200, got ${resAsc.statusCode}: ${resAsc.body}`);
    const bodyAsc = JSON.parse(resAsc.body);
    assert.strictEqual(bodyAsc.success, true);
    assert.strictEqual(bodyAsc.data.length, 25);
    const asc1 = bodyAsc.data[0];
    const asc2 = bodyAsc.data[1];
    const ascAum1 = asc1.familyAumCrores ?? asc1.aumCrores;
    const ascAum2 = asc2.familyAumCrores ?? asc2.aumCrores;
    assert(ascAum1 <= ascAum2, `ASC sort order: ${ascAum1} <= ${ascAum2}`);
    console.log(`  ✓ PASS: sort_by=family_aum&sort_order=asc verified (#1 ${asc1.schemeName}: ₹${ascAum1} Cr <= #2 ${asc2.schemeName}: ₹${ascAum2} Cr)`);

    // 3. Verify companion plans grouped with primary scheme under family_aum sort
    const resBaroda = await app.inject({
      method: 'GET',
      url: '/api/funds?search=Baroda%20BNP%20Paribas%20Large%20and%20Mid%20Cap%20fund&sort_by=family_aum&sort_order=desc',
    });
    assert.strictEqual(resBaroda.statusCode, 200);
    const bodyBaroda = JSON.parse(resBaroda.body);
    assert.strictEqual(bodyBaroda.data.length, 4);
    for (const b of bodyBaroda.data) {
      assert.strictEqual(b.familyAumCrores, 1762.3672, `All companion plans must have familyAumCrores = 1762.3672`);
    }
    console.log(`  ✓ PASS: All 4 Baroda companion plans share familyAumCrores = ₹1,762.3672 Cr and are grouped together`);

    // 4. Backward compatibility: sort_by=aum still works
    const resAum = await app.inject({
      method: 'GET',
      url: '/api/funds?sort_by=aum&sort_order=desc&limit=5',
    });
    assert.strictEqual(resAum.statusCode, 200);
    console.log(`  ✓ PASS: Backward compatibility sort_by=aum accepted by whitelist`);
  }

  await app.close();
  console.log('\n======================================================================');
  console.log('>>> ALL TASK 28A DEFECT REPAIR CHECKS PASSED SUCCESSFULLY! <<<');
  console.log('======================================================================');
}

runTests().catch(err => {
  console.error('Test Suite Failed:', err);
  process.exit(1);
});
