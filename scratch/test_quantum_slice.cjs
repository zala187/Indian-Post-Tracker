const xlsx = require('../backend/node_modules/xlsx');
const wb = xlsx.readFile('backend/data/verified-disclosures/21_quantum_all_schemes_2026_10.xlsx');
const rows = xlsx.utils.sheet_to_json(wb.Sheets['Index'], { header: 1 });
console.log('Total rows:', rows.length);
for (let i = 0; i < rows.length; i++) {
  if (rows[i] && rows[i].length > 0) {
    console.log(i, rows[i]);
  }
}
