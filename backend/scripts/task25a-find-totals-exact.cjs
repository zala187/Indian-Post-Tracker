const path = require('path');
const xlsx = require('xlsx');

const dir = path.resolve(__dirname, '../data/verified-disclosures');

function findTotal(wbName, sheetName) {
  const wb = xlsx.readFile(path.join(dir, wbName));
  const ws = wb.Sheets[sheetName];
  const rows = xlsx.utils.sheet_to_json(ws, { header: 1 });
  for (let i = 0; i < rows.length; i++) {
    const rowStr = (rows[i] || []).join(' ');
    if (/grand total|total net assets|net assets/i.test(rowStr)) {
      console.log(`${wbName} [${sheetName}] Row ${i}:`, rows[i]);
    }
  }
}

findTotal('sbi-large-cap-fund-monthly-portfolio---september-2026.xlsx', 'SBLUECHIP');
findTotal('Monthly_HDFC_Large_Cap_Fund_30_September_2026.xlsx', 'HDFCT2');
findTotal('NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls', 'GF');
