const xlsx = require('xlsx');
const path = require('path');

const wbPath = path.resolve(__dirname, '../data/verified-disclosures/71_tata_all_schemes_2024_09.xlsx');
const wb = xlsx.readFile(wbPath);

console.log('--- TATA TSLVFOF ---');
const s1 = wb.Sheets['TSLVFOF'];
const r1 = xlsx.utils.sheet_to_json(s1, { header: 1, raw: false });
for (let i = 0; i < Math.min(25, r1.length); i++) {
  if (r1[i]?.length) console.log(`Row ${i+1}:`, r1[i].filter(Boolean).join(' | '));
}

console.log('--- TATA TAF ---');
const s2 = wb.Sheets['TAF'];
const r2 = xlsx.utils.sheet_to_json(s2, { header: 1, raw: false });
for (let i = 0; i < Math.min(25, r2.length); i++) {
  if (r2[i]?.length) console.log(`Row ${i+1}:`, r2[i].filter(Boolean).join(' | '));
}
