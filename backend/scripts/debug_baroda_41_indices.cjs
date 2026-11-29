const xlsx = require('xlsx');

const barodaWb = xlsx.readFile('backend/data/verified-disclosures/69_baroda_bnpparibas_2024_09.xls');
const ws41 = barodaWb.Sheets['T0ME41'];
const rows41 = xlsx.utils.sheet_to_json(ws41, { header: 1 });

for (let r = 5; r <= 15; r++) {
  console.log(`\nRow ${r}:`);
  rows41[r].forEach((val, idx) => console.log(`  [${idx}] =`, val, `(type: ${typeof val})`));
}
