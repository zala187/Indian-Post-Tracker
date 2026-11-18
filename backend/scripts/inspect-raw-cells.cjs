const path = require('path');
const xlsx = require('xlsx');

const dir = path.join(__dirname, '../data/verified-disclosures');

function inspectRows(filename, sheetname) {
  const wb = xlsx.readFile(path.join(dir, filename));
  const ws = wb.Sheets[sheetname];
  const rows = xlsx.utils.sheet_to_json(ws, { header: 1 });
  console.log(`\n=== RAW ROWS FOR ${filename} (${sheetname}) ===`);
  for (let r = 0; r < Math.min(25, rows.length); r++) {
    console.log(`Row ${r}:`, rows[r]);
  }
}

inspectRows('sbi-focused-fund-monthly-portfolio---september-2026.xlsx', 'SFEF');
inspectRows('PPLF_PPFAS_Monthly_Portfolio_Report_September_30_2026.xlsx', 'PPLF');
