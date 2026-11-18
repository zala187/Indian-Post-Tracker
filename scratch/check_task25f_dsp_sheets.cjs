const fs = require('fs');

const content = fs.readFileSync('task25f_missing_evidence_extraction.md', 'utf8');
const lines = content.split('\n');

const dspLines = lines.filter(l => l.includes('12_dsp_statutory_debt_2026_10.xlsx'));
console.log('Total DSP rows in Task 25F:', dspLines.length);

const sheetCounts = {};
for (const l of dspLines) {
  const parts = l.split('|').map(p => p.trim());
  // | # | AMFI Code | Scheme Name | Benchmark | Source | Worksheet | Row | Cell |
  const sheet = parts[6];
  sheetCounts[sheet] = (sheetCounts[sheet] || 0) + 1;
}

console.log('Worksheets and counts in Task 25F (' + Object.keys(sheetCounts).length + ' worksheets):');
let sum = 0;
for (const [sheet, cnt] of Object.entries(sheetCounts)) {
  console.log(`- ${sheet}: ${cnt}`);
  sum += cnt;
}
console.log('Total sum in Task 25F:', sum);
