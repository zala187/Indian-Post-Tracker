const fs = require('fs');

const full431 = JSON.parse(fs.readFileSync('scratch/all_431_benchmarks_audit.json', 'utf8'));
const dspRecords = full431.dsp;

console.log('--- Schemes in [GILT] ---');
const gilt = dspRecords.filter(r => r.sourceDoc.includes('[GILT]'));
for (const r of gilt) {
  console.log(`${r.code} | ${r.name} | ${r.dbBenchmark} | ${r.sourceDoc}`);
}

console.log('\n--- Schemes in [ULTRA] ---');
const ultra = dspRecords.filter(r => r.sourceDoc.includes('[ULTRA]'));
for (const r of ultra) {
  console.log(`${r.code} | ${r.name} | ${r.dbBenchmark} | ${r.sourceDoc}`);
}
