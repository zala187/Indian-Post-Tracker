const xlsx = require('xlsx');

const wb = xlsx.readFile('backend/data/verified-disclosures/71_tata_all_schemes_2024_09.xlsx');
const ws = wb.Sheets['TCORPBF'];
const data = xlsx.utils.sheet_to_json(ws, { header: 1 });

for (let r = 0; r < data.length; r++) {
  const row = data[r];
  if (!row) continue;
  const isin = row[1];
  const name = row[2];
  const val = row[5] || row[4];
  const pct = row[6] || row[5];
  if (r > 15 && (r < 30 || r > 110 || (name && (name.includes('Total') || name.includes('TREPS') || name.includes('Net') || name.includes('Cash') || name.includes('Grand'))))) {
    console.log(`Row ${r}: isin=${isin} name=${name} val=${val} pct=${pct}`);
  }
}
