const xlsx = require('xlsx');

const wb = xlsx.readFile('backend/data/verified-disclosures/78_groww_monthly_portfolio_2024_09.xlsx');
const ws = wb.Sheets['IB49'];
const data = xlsx.utils.sheet_to_json(ws, { header: 1 });

for (let r = 0; r < data.length; r++) {
  const row = data[r];
  if (row && row.some(x => x !== null && x !== undefined && x !== '')) {
    const isin = row[1];
    const name = row[2];
    const qty = row[4];
    const val = row[5];
    const pct = row[6];
    if (r < 10 || r > 180 || isin || (name && (name.includes('Total') || name.includes('Futures') || name.includes('Net') || name.includes('TREPS')))) {
      console.log(`Row ${r}: [ISIN=${isin}] Name=${name} Qty=${qty} Val=${val} Pct=${pct}`);
    }
  }
}
