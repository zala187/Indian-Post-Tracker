const xlsx = require('xlsx');

const wb = xlsx.readFile('backend/data/verified-disclosures/71_tata_all_schemes_2024_09.xlsx');
const ws = wb.Sheets['TCORPBF'];
const data = xlsx.utils.sheet_to_json(ws, { header: 1 });

console.log('Row 21 header:', data[21]);
for (let r = 22; r <= 35; r++) {
  console.log(`Row ${r}:`, data[r]);
}
for (let r = 110; r < 140; r++) {
  if (data[r] && data[r].length > 0) {
    console.log(`Row ${r}:`, data[r]);
  }
}
