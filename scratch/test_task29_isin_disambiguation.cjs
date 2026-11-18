const fs = require('fs');
const path = require('path');

console.log('======================================================================');
console.log('   TASK 29: AMFI ISIN DISAMBIGUATION - VERIFICATION TEST SUITE       ');
console.log('======================================================================\n');

let totalTests = 0;
let passedTests = 0;
let failedTests = 0;

function assert(condition, message, details = null) {
  totalTests++;
  if (condition) {
    passedTests++;
    console.log(`  ✓ PASS: ${message}`);
  } else {
    failedTests++;
    console.error(`  ✗ FAIL: ${message}`);
    if (details) {
      console.error('    Details:', JSON.stringify(details, null, 2));
    }
  }
}

// 1. Load isinDisambiguation module (using dynamic import or ESM)
async function runTests() {
  const isinModule = await import('../frontend/src/utils/isinDisambiguation.js');
  const { AMFI_DUPLICATE_ISINS, isDuplicateIsin, getIsinDisambiguation } = isinModule;

  // TEST SUITE 1: Registry Integrity
  console.log('[1/5] Testing Registry Integrity (5 Duplicate Pairs)...');
  const expectedIsins = [
    'INF204KB1XN0',
    'INF204KB1XK6',
    'INF204KB1304',
    'INF204KA1UU2',
    'INF204KA1US6',
  ];

  assert(Object.keys(AMFI_DUPLICATE_ISINS).length === 5, 'Registry contains exactly 5 duplicate ISIN pairs');
  expectedIsins.forEach((isin) => {
    assert(isDuplicateIsin(isin), `isDuplicateIsin('${isin}') returns true`);
    const entry = AMFI_DUPLICATE_ISINS[isin];
    assert(entry && Object.keys(entry.schemes).length === 2, `ISIN ${isin} maps to exactly 2 schemes`);
  });

  // TEST SUITE 2: Normal Non-Duplicate Funds Unaffected
  console.log('\n[2/5] Testing Normal Non-Duplicate Funds Display Invariance...');
  const normalIsins = [
    'INF879O01027', // Parag Parikh Flexi Cap Direct Growth
    'INF209K01166', // Nippon India Growth Fund Direct Growth
    'INF179K01BE2', // HDFC Mid-Cap Opportunities Direct Growth
    'INF200K01123', // SBI Bluechip / Large Cap Direct Growth
    'INF179K01BB8', // HDFC Top 100 Direct Growth
  ];

  normalIsins.forEach((isin) => {
    assert(!isDuplicateIsin(isin), `Normal fund ISIN ${isin} is NOT marked as duplicate`);
    assert(getIsinDisambiguation(isin, '122639') === null, `getIsinDisambiguation('${isin}') returns null`);
  });

  // Case insensitivity and whitespace tolerance
  assert(isDuplicateIsin(' inf204kb1xn0 '), 'Handles lowercase and whitespace gracefully');
  assert(!isDuplicateIsin(null), 'Handles null safely');
  assert(!isDuplicateIsin(''), 'Handles empty string safely');

  // TEST SUITE 3: Pair-by-Pair Sibling Reciprocity & Distinguishing Series
  console.log('\n[3/5] Testing Sibling Reciprocity & Distinguishing Series Across All 5 Pairs...');

  // Pair 1: INF204KB1XN0 (142916 vs 143451)
  const p1_a = getIsinDisambiguation('INF204KB1XN0', '142916');
  const p1_b = getIsinDisambiguation('INF204KB1XN0', '143451');
  assert(p1_a.schemeInfo.distinguishingSeries.includes('XXXVI'), 'Pair 1 Scheme A is Series XXXVI');
  assert(p1_b.schemeInfo.distinguishingSeries.includes('XXXVII'), 'Pair 1 Scheme B is Series XXXVII');
  assert(p1_a.schemeInfo.siblingCode === '143451', 'Pair 1 Scheme A references sibling 143451');
  assert(p1_b.schemeInfo.siblingCode === '142916', 'Pair 1 Scheme B references sibling 142916');

  // Pair 2: INF204KB1XK6 (142913 vs 143452)
  const p2_a = getIsinDisambiguation('INF204KB1XK6', '142913');
  const p2_b = getIsinDisambiguation('INF204KB1XK6', '143452');
  assert(p2_a.schemeInfo.distinguishingSeries.includes('XXXVI'), 'Pair 2 Scheme A is Series XXXVI');
  assert(p2_b.schemeInfo.distinguishingSeries.includes('XXXVII'), 'Pair 2 Scheme B is Series XXXVII');
  assert(p2_a.schemeInfo.siblingCode === '143452', 'Pair 2 Scheme A references sibling 143452');
  assert(p2_b.schemeInfo.siblingCode === '142913', 'Pair 2 Scheme B references sibling 142913');

  // Pair 3: INF204KB1304 (139251 vs 139252)
  const p3_a = getIsinDisambiguation('INF204KB1304', '139251');
  const p3_b = getIsinDisambiguation('INF204KB1304', '139252');
  assert(p3_a.schemeInfo.siblingCode === '139252', 'Pair 3 Scheme A references sibling 139252');
  assert(p3_b.schemeInfo.siblingCode === '139251', 'Pair 3 Scheme B references sibling 139251');

  // Pair 4: INF204KA1UU2 (131348 vs 131537)
  const p4_a = getIsinDisambiguation('INF204KA1UU2', '131348');
  const p4_b = getIsinDisambiguation('INF204KA1UU2', '131537');
  assert(p4_a.schemeInfo.distinguishingSeries.includes('Series 7'), 'Pair 4 Scheme A is Series 7');
  assert(p4_b.schemeInfo.distinguishingSeries.includes('Series 8'), 'Pair 4 Scheme B is Series 8');
  assert(p4_a.schemeInfo.siblingCode === '131537', 'Pair 4 Scheme A references sibling 131537');
  assert(p4_b.schemeInfo.siblingCode === '131348', 'Pair 4 Scheme B references sibling 131348');

  // Pair 5: INF204KA1US6 (131346 vs 131539)
  const p5_a = getIsinDisambiguation('INF204KA1US6', '131346');
  const p5_b = getIsinDisambiguation('INF204KA1US6', '131539');
  assert(p5_a.schemeInfo.distinguishingSeries.includes('Series 7'), 'Pair 5 Scheme A is Series 7');
  assert(p5_b.schemeInfo.distinguishingSeries.includes('Series 8'), 'Pair 5 Scheme B is Series 8');
  assert(p5_a.schemeInfo.siblingCode === '131539', 'Pair 5 Scheme A references sibling 131539');
  assert(p5_b.schemeInfo.siblingCode === '131346', 'Pair 5 Scheme B references sibling 131346');

  // TEST SUITE 4: Verification Against Official AMFI NAVAll.txt Feed
  console.log('\n[4/5] Testing Direct Matching Against Official AMFI NAVAll.txt Feed...');
  const navAllPath = path.resolve(__dirname, '../backend/data/verified-disclosures/NAVAll.txt');
  const rawText = fs.readFileSync(navAllPath, 'utf-8');
  const lines = rawText.split(/\r?\n/);

  const foundInNavAll = new Map();
  expectedIsins.forEach((isin) => foundInNavAll.set(isin, []));

  lines.forEach((line) => {
    if (!line.includes(';')) return;
    const parts = line.split(';');
    const code = parts[0]?.trim();
    const isin = parts[1]?.trim();
    const name = parts[3]?.trim();
    if (foundInNavAll.has(isin)) {
      foundInNavAll.get(isin).push({ code, name, rawLine: line });
    }
  });

  expectedIsins.forEach((isin) => {
    const records = foundInNavAll.get(isin);
    assert(records.length === 2, `NAVAll.txt confirms exactly 2 schemes for ISIN ${isin} (Found ${records.length})`);
    const regCodes = Object.keys(AMFI_DUPLICATE_ISINS[isin].schemes);
    const navCodes = records.map((r) => r.code);
    assert(
      regCodes.sort().join(',') === navCodes.sort().join(','),
      `AMFI codes match perfectly for ${isin}: [${navCodes.join(', ')}]`
    );
  });

  // TEST SUITE 5: Production Build Artifacts Verification
  console.log('\n[5/5] Testing Frontend Production Bundling Artifacts...');
  const distHtml = path.resolve(__dirname, '../frontend/dist/index.html');
  assert(fs.existsSync(distHtml), 'frontend/dist/index.html exists from production build');
  const distAssets = fs.readdirSync(path.resolve(__dirname, '../frontend/dist/assets'));
  const jsBundle = distAssets.find((f) => f.endsWith('.js'));
  const cssBundle = distAssets.find((f) => f.endsWith('.css'));
  assert(Boolean(jsBundle), `Production JS bundle exists: ${jsBundle}`);
  assert(Boolean(cssBundle), `Production CSS bundle exists: ${cssBundle}`);

  console.log('\n======================================================================');
  console.log(`TEST SUMMARY: Total: ${totalTests} | Passed: ${passedTests} | Failed: ${failedTests}`);
  if (failedTests === 0) {
    console.log('>>> ALL TASK 29 ISIN DISAMBIGUATION TESTS PASSED PERFECTLY! <<<');
  } else {
    console.error('>>> SOME TESTS FAILED! CHECK OUTPUT ABOVE. <<<');
  }
  console.log('======================================================================\n');
}

runTests().catch((err) => {
  console.error('Test execution error:', err);
  process.exit(1);
});
