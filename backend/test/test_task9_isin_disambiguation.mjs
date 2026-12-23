import assert from 'assert';
import {
  AMFI_DUPLICATE_ISINS,
  isDuplicateIsin,
  getIsinDisambiguation,
} from '../../frontend/src/utils/isinDisambiguation.js';

const ISIN_FORMAT_RX = /^[A-Z]{2}[A-Z0-9]{9}\d$/;
const results = [];
function test(name, fn) {
  try {
    fn();
    results.push({ name, status: 'PASS' });
    console.log(`[PASS] ${name}`);
  } catch (err) {
    results.push({ name, status: 'FAIL', error: err.message });
    console.log(`[FAIL] ${name} — ${err.message}`);
    process.exitCode = 1;
  }
}

// 1. Unique ISIN
test('Unique valid ISIN is not flagged as duplicate and returns null disambiguation', () => {
  const uniqueIsin = 'INF879O01027';
  assert.strictEqual(ISIN_FORMAT_RX.test(uniqueIsin), true);
  assert.strictEqual(isDuplicateIsin(uniqueIsin), false);
  assert.strictEqual(getIsinDisambiguation(uniqueIsin, '122639'), null);
});

// 2. Duplicate ISIN (all 5 documented pairs)
test('All 5 documented AMFI duplicate ISIN pairs are detected with 2 distinct schemes each', () => {
  const expected = ['INF204KB1XN0', 'INF204KB1XK6', 'INF204KB1304', 'INF204KA1UU2', 'INF204KA1US6'];
  assert.deepStrictEqual(Object.keys(AMFI_DUPLICATE_ISINS).sort(), expected.sort());
  for (const isin of expected) {
    assert.strictEqual(ISIN_FORMAT_RX.test(isin), true, `valid ISO format for ${isin}`);
    assert.strictEqual(isDuplicateIsin(isin), true);
    const info = getIsinDisambiguation(isin);
    assert.strictEqual(info.allSchemes.length, 2, `${isin} should have 2 sibling schemes`);
  }
});

// 3. Ambiguous mapping (duplicate ISIN without schemeCode or with unknown schemeCode)
test('Ambiguous duplicate ISIN without schemeCode returns schemeInfo=null and both siblings', () => {
  const info = getIsinDisambiguation('INF204KB1XN0');
  assert.ok(info);
  assert.strictEqual(info.schemeInfo, null);
  assert.strictEqual(info.allSchemes.length, 2);

  const infoUnknownCode = getIsinDisambiguation('INF204KB1XN0', '999999');
  assert.strictEqual(infoUnknownCode.schemeInfo, null);
  assert.strictEqual(infoUnknownCode.allSchemes.length, 2);
});

// 4. Missing ISIN
test('Missing ISIN (null, undefined, empty, whitespace) fails closed', () => {
  for (const val of [null, undefined, '', '   ']) {
    assert.strictEqual(isDuplicateIsin(val), false);
    assert.strictEqual(getIsinDisambiguation(val), null);
  }
});

// 5. Invalid ISIN
test('Invalid / placeholder ISINs fail ISO format check and are not falsely matched', () => {
  for (const bad of ['INEA102873IR', 'INE12F80PREF', 'INVALID', '12345', 'INF204']) {
    assert.strictEqual(ISIN_FORMAT_RX.test(bad), false, `${bad} must fail ISO ISIN regex`);
    assert.strictEqual(isDuplicateIsin(bad), false);
    assert.strictEqual(getIsinDisambiguation(bad), null);
  }
});

// 6. No incorrect automatic selection & exact code-scoped resolution
test('Exact schemeCode selects only the matching sibling and never silently swaps', () => {
  const a = getIsinDisambiguation('INF204KA1UU2', '131348');
  const b = getIsinDisambiguation('INF204KA1UU2', '131537');
  assert.strictEqual(a.schemeInfo.schemeCode, '131348');
  assert.strictEqual(a.schemeInfo.siblingCode, '131537');
  assert.strictEqual(b.schemeInfo.schemeCode, '131537');
  assert.strictEqual(b.schemeInfo.siblingCode, '131348');
  assert.notStrictEqual(a.schemeInfo.distinguishingSeries, b.schemeInfo.distinguishingSeries);
});

console.log(`\nTASK9_ISIN_TESTS: ${results.filter((r) => r.status === 'PASS').length}/${results.length} PASS`);
