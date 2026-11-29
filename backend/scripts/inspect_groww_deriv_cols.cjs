const xlsx = require('xlsx');

const wb = xlsx.readFile('backend/data/verified-disclosures/78_groww_monthly_portfolio_2024_09.xlsx');
const ws = wb.Sheets['IB49'];
const data = xlsx.utils.sheet_to_json(ws, { header: 1 });

for (let r = 77; r <= 89; r++) {
  console.log(`Row ${r}:`, data[r]);
}
