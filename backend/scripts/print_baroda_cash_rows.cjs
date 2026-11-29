const xlsx = require('xlsx');

const barodaWb = xlsx.readFile('backend/data/verified-disclosures/69_baroda_bnpparibas_2024_09.xls');

console.log('=== T0ME43 (Income Plus Arb FoF) ===');
const ws43 = barodaWb.Sheets['T0ME43'];
const rows43 = xlsx.utils.sheet_to_json(ws43, { header: 1 });
for (let r = 10; r <= 15; r++) {
  console.log(`Row ${r}:`, rows43[r]);
}

console.log('\n=== T0ME44 (Multi Asset FoF) ===');
const ws44 = barodaWb.Sheets['T0ME44'];
const rows44 = xlsx.utils.sheet_to_json(ws44, { header: 1 });
for (let r = 14; r <= 19; r++) {
  console.log(`Row ${r}:`, rows44[r]);
}

console.log('\n=== T0ME41 (Childrens Fund) ===');
const ws41 = barodaWb.Sheets['T0ME41'];
const rows41 = xlsx.utils.sheet_to_json(ws41, { header: 1 });
for (let r = 77; r <= 86; r++) {
  console.log(`Row ${r}:`, rows41[r]);
}
