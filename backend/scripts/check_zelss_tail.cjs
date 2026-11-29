const xlsx = require('xlsx');

const wb = xlsx.readFile('backend/data/verified-disclosures/49_zerodha_elss_2026_10.xlsx');
const ws = wb.Sheets['ZELSS'];
const data = xlsx.utils.sheet_to_json(ws, { header: 1 });

for (let r = 290; r <= 306; r++) {
  const row = data[r];
  if (row && row.some(Boolean)) {
    console.log(`Row ${r}:`, row.filter(Boolean));
  }
}
