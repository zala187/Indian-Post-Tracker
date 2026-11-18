const xlsx = require('../backend/node_modules/xlsx');
const path = require('path');

const qPath = path.resolve('backend/data/verified-disclosures/21_quantum_all_schemes_2026_10.xlsx');
const wb = xlsx.readFile(qPath);

console.log('--- Exact Tier 1 Benchmarks Disclosed in 21_quantum_all_schemes_2026_10.xlsx ---');
for (const sName of wb.SheetNames) {
  if (sName === 'Index') continue;
  const ws = wb.Sheets[sName];
  const rows = xlsx.utils.sheet_to_json(ws, { header: 1, defval: '' });
  for (let r = 0; r < rows.length; r++) {
    const line = (rows[r] || []).join(' ');
    if (/Tier I Benchmark/i.test(line)) {
      console.log(`Sheet [${sName}] R${r}:`, line.trim());
    }
  }
}
