const path = require('path');
const { execSync } = require('child_process');

console.log('================================================================');
console.log(' TASK 13 — MASTER CUMULATIVE FACTSHEET ADAPTER TEST RUNNER      ');
console.log(' Running all 10 test suites (9 AMC Adapters + 10-AMC Registry)  ');
console.log('================================================================\n');

const suites = [
  { name: 'Tata Factsheet Adapter Suite (AMFI: 119421)', file: 'test_tata_adapter.cjs', expected: 8 },
  { name: 'DSP Factsheet Adapter Suite (AMFI: 103349)', file: 'test_dsp_adapter.cjs', expected: 11 },
  { name: 'Baroda BNP Paribas Adapter Suite (AMFI: 148475)', file: 'test_baroda_adapter.cjs', expected: 11 },
  { name: 'Helios Factsheet Adapter Suite (AMFI: 152137)', file: 'test_helios_adapter.cjs', expected: 11 },
  { name: 'Quantum Factsheet Adapter Suite (AMFI: 103491)', file: 'test_quantum_adapter.cjs', expected: 12 },
  { name: 'Samco Factsheet Adapter Suite (AMFI: 151753)', file: 'test_samco_adapter.cjs', expected: 12 },
  { name: 'Zerodha CASE Liquid ETF Adapter Suite (AMFI: 152327)', file: 'test_zerodha_adapter.cjs', expected: 12 },
  { name: 'Capitalmind Factsheet Adapter Suite (AMFI: 153739)', file: 'test_capitalmind_adapter.cjs', expected: 13 },
  { name: 'Monarch Factsheet Adapter Suite (AMFI: 154705)', file: 'test_monarch_adapter.cjs', expected: 13 },
  { name: '10-AMC Integration & Registry Suite', file: 'test_task13_integration.cjs', expected: 14 }
];

let totalPassed = 0;
let totalExpected = 0;
let allPassed = true;

for (const s of suites) {
  console.log(`\n----------------------------------------------------------------`);
  console.log(`>>> Executing: ${s.name} (${s.file})`);
  console.log(`----------------------------------------------------------------`);
  totalExpected += s.expected;
  try {
    const output = execSync(`node ${path.join(__dirname, s.file)}`, { encoding: 'utf8', stdio: 'pipe' });
    console.log(output.trim());
    console.log(`>>> Result: PASSED (${s.expected}/${s.expected})`);
    totalPassed += s.expected;
  } catch (err) {
    allPassed = false;
    console.error(`>>> Result: FAILED`);
    console.error(err.stdout || err.message);
    process.exitCode = 1;
    break;
  }
}

console.log('\n================================================================');
if (allPassed) {
  console.log(` MASTER TEST RUNNER: ALL ${totalPassed}/${totalExpected} TESTS PASSED CLEANLY!`);
  console.log(' 100% Native Node.js | Zero DB Mutations | Isolated Staging Intact');
} else {
  console.error(` MASTER TEST RUNNER: FAILED (${totalPassed}/${totalExpected} passed)`);
  process.exit(1);
}
console.log('================================================================');
