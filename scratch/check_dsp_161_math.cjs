const fs = require('fs');
const path = require('path');
const xlsx = require('../backend/node_modules/xlsx');

const full431 = JSON.parse(fs.readFileSync('scratch/all_431_benchmarks_audit.json', 'utf8'));
const dspRecords = full431.dsp;

console.log('Total DSP records in audit JSON:', dspRecords.length);

const sheetCounts = {};
for (const r of dspRecords) {
  const match = r.sourceDoc.match(/\[(.*?)\]/);
  const sheet = match ? match[1] : 'UNKNOWN';
  sheetCounts[sheet] = (sheetCounts[sheet] || 0) + 1;
}

console.log('Worksheet counts from all 161 records:');
let total = 0;
for (const [sheet, count] of Object.entries(sheetCounts)) {
  console.log(`- [${sheet}]: ${count}`);
  total += count;
}
console.log('Total sum of sheet counts:', total);

// Check if any DSP record has no sheet or different sheet
const wb = xlsx.readFile(path.resolve('backend/data/verified-disclosures/12_dsp_statutory_debt_2026_10.xlsx'));
console.log('\nTotal sheets in workbook:', wb.SheetNames.length);
console.log('Workbook sheets:', wb.SheetNames);

// Which sheets in workbook have 0 records in 161?
const unusedSheets = wb.SheetNames.filter(s => !sheetCounts[s]);
console.log('Unused sheets in workbook:', unusedSheets);
