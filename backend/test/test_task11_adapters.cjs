const path = require('path');
const { execSync } = require('child_process');

console.log('================================================================');
console.log(' TASK 11B — UNIFIED TEST RUNNER: QUANTUM (103491) & SAMCO (151753)');
console.log('================================================================\n');

const tests = [
  { name: 'Quantum Mutual Fund Adapter Test Suite (AMFI: 103491)', file: 'test_quantum_adapter.cjs' },
  { name: 'Samco Mutual Fund Adapter Test Suite (AMFI: 151753)', file: 'test_samco_adapter.cjs' }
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
  console.log(' TASK 11B: ALL QUANTUM & SAMCO ADAPTER TESTS PASSED (24/24)     ');
  console.log('================================================================');
} else {
  console.error('\nFAILED: Some tests did not pass.');
  process.exit(1);
}
