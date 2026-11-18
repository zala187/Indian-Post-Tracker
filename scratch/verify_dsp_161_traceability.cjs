const fs = require('fs');

const full431 = JSON.parse(fs.readFileSync('scratch/all_431_benchmarks_audit.json', 'utf8'));
const dsp = full431.dsp;

console.log('Total DSP records:', dsp.length);

const seenCodes = new Set();
const duplicates = [];
const unmapped = [];

for (let i = 0; i < dsp.length; i++) {
  const item = dsp[i];
  if (seenCodes.has(item.code)) {
    duplicates.push(item.code);
  }
  seenCodes.add(item.code);
  if (!item.sourceDoc || !item.dbBenchmark) {
    unmapped.push(item.code);
  }
}

console.log('Unique codes count:', seenCodes.size);
console.log('Duplicates count:', duplicates.length);
if (duplicates.length > 0) console.log('Duplicates:', duplicates);
console.log('Unmapped count:', unmapped.length);
if (unmapped.length > 0) console.log('Unmapped:', unmapped);

// Compare with the 161 reconciled table from Task 25I
const reconciled = JSON.parse(fs.readFileSync('scratch/dsp_161_full_reconciled_table.json', 'utf8'));
console.log('Reconciled rows count:', reconciled.length);

const missingFromReconciled = dsp.filter(d => !reconciled.find(r => r.code === d.code));
console.log('Missing from reconciled table:', missingFromReconciled.length);
