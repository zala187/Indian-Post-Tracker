const fs = require('fs');
const path = require('path');
const xlsx = require('../backend/node_modules/xlsx');

const full431 = JSON.parse(fs.readFileSync('scratch/all_431_benchmarks_audit.json', 'utf8'));
const dsp = full431.dsp;
console.log('Total DSP records in JSON:', dsp.length);

const wb = xlsx.readFile(path.resolve('backend/data/verified-disclosures/12_dsp_statutory_debt_2026_10.xlsx'));
console.log('Workbook sheets (' + wb.SheetNames.length + '):', wb.SheetNames);

// Group by scheme name
const byScheme = {};
for (const s of dsp) {
  const match = s.sourceDoc.match(/\[(.*?)\]/);
  const sheet = match ? match[1] : 'UNKNOWN';
  if (!byScheme[s.name]) {
    byScheme[s.name] = { count: 0, codes: [], sheet: sheet };
  }
  byScheme[s.name].count++;
  byScheme[s.name].codes.push(s.code);
}

console.log('\n--- SCHEMES AND COUNTS ---');
let totalSchemes = 0;
for (const [name, info] of Object.entries(byScheme)) {
  console.log(`- ${name} (Sheet: [${info.sheet}]): ${info.count} codes`);
  totalSchemes += info.count;
}
console.log('Total across schemes:', totalSchemes);

// Group by sheet
const bySheet = {};
for (const s of dsp) {
  const match = s.sourceDoc.match(/\[(.*?)\]/);
  const sheet = match ? match[1] : 'UNKNOWN';
  if (!bySheet[sheet]) bySheet[sheet] = { count: 0, schemes: new Set() };
  bySheet[sheet].count++;
  bySheet[sheet].schemes.add(s.name);
}

console.log('\n--- SHEETS AND COUNTS ---');
let totalSheets = 0;
for (const [sheet, info] of Object.entries(bySheet)) {
  console.log(`- Sheet [${sheet}]: ${info.count} codes (Schemes: ${Array.from(info.schemes).join(', ')})`);
  totalSheets += info.count;
}
console.log('Total across sheets:', totalSheets);
