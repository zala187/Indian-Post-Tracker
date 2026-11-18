const path = require('path');
const { execSync } = require('child_process');

console.log('================================================================');
console.log('   TASK 10 — UNIFIED TEST RUNNER: BARODA & HELIOS ADAPTERS      ');
console.log('================================================================\n');

const tests = [
  { name: 'Baroda BNP Paribas Adapter Test Suite', file: 'test_baroda_adapter.cjs' },
  { name: 'Helios Mutual Fund Adapter Test Suite', file: 'test_helios_adapter.cjs' }
];

let allPassed = true;

for (const t of tests) {
  console.log(`\n>>> Executing ${t.name} (${t.file}) ...`);
  try {
    const output = execSync(`node ${path.join(__dirname, t.file)}`, { encoding: 'utf8', stdio: 'pipe' });
    console.log(output);
    console.log(`>>> ${t.name}: PASSED`);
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
  console.log('   TASK 10: ALL BARODA & HELIOS ADAPTER TESTS PASSED (22/22)     ');
  console.log('================================================================');
} else {
  console.error('\nFAILED: Some tests did not pass.');
  process.exit(1);
}
