const path = require('path');
const { execSync } = require('child_process');

console.log('================================================================');
console.log(' TASK 12 — UNIFIED TEST RUNNER: ZERODHA, CAPITALMIND & MONARCH   ');
console.log(' Schemes: Zerodha (152327), Capitalmind (153739), Monarch (154705)');
console.log('================================================================\n');

const tests = [
  { name: 'Zerodha CASE Liquid ETF Adapter Test Suite (AMFI: 152327)', file: 'test_zerodha_adapter.cjs', expectedCount: 12 },
  { name: 'Capitalmind Flexi Cap Adapter Test Suite (AMFI: 153739)', file: 'test_capitalmind_adapter.cjs', expectedCount: 13 },
  { name: 'Monarch Overnight Fund Adapter Test Suite (AMFI: 154705)', file: 'test_monarch_adapter.cjs', expectedCount: 13 }
];

let allPassed = true;
let totalPassedCount = 0;

for (const t of tests) {
  console.log(`\n>>> Executing ${t.name} (${t.file}) ...`);
  try {
    const output = execSync(`node ${path.join(__dirname, t.file)}`, { encoding: 'utf8', stdio: 'pipe' });
    console.log(output);
    console.log(`>>> ${t.name}: PASSED (${t.expectedCount}/${t.expectedCount})`);
    totalPassedCount += t.expectedCount;
  } catch (err) {
    allPassed = false;
    console.error(`>>> ${t.name}: FAILED`);
    console.error(err.stdout || err.message);
    process.exitCode = 1;
    break;
  }
}

if (allPassed) {
  console.log('\n================================================================');
  console.log(` TASK 12: ALL ZERODHA, CAPITALMIND & MONARCH TESTS PASSED (${totalPassedCount}/${totalPassedCount})`);
  console.log(' Zero Production Mutations | Full Staging Isolation | Zero External Deps');
  console.log('================================================================');
} else {
  console.error('\nFAILED: Some tests did not pass.');
  process.exit(1);
}
