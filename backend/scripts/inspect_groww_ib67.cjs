const xlsx = require('xlsx');

const wb = xlsx.readFile('backend/data/verified-disclosures/78_groww_monthly_portfolio_2024_09.xlsx');
const ws = wb.Sheets['IB67'];
const data = xlsx.utils.sheet_to_json(ws, { header: 1 });

for (let r = 0; r < data.length; r++) {
  const row = data[r];
  if (!row) continue;
  const isin = row[1];
  const name = row[2];
  const cat = row[3];
  const qty = row[4];
  const val = row[5];
  const pct = row[6];
  if (!isin && name) {
    console.log(`[SECTION] Row ${r}: ${name} (val: ${val}, pct: ${pct})`);
  } else if (r === 0 || r === 1 || r === 2) {
    console.log(`[HEADER] Row ${r}: isin=${isin} name=${name}`);
  }
}
