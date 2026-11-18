const fs = require('fs');
const path = require('path');
const xlsx = require('xlsx');

const dir = path.join(__dirname, '../data/verified-disclosures');

function searchTerInWb(filename) {
  console.log(`\n--- Searching TER in ${filename} ---`);
  const wb = xlsx.readFile(path.join(dir, filename));
  let found = 0;
  for (const sheetName of wb.SheetNames) {
    const ws = wb.Sheets[sheetName];
    const data = xlsx.utils.sheet_to_json(ws, { header: 1 });
    for (let r = 0; r < data.length; r++) {
      const row = data[r] || [];
      const line = row.map(c => String(c)).join(' | ');
      if (/total\s*expense\s*ratio|\bter\b|expense\s*ratio/i.test(line)) {
        console.log(`[${filename} : ${sheetName} row ${r}]:`, line.slice(0, 150));
        found++;
        if (found > 3) break;
      }
    }
    if (found > 3) break;
  }
  if (found === 0) {
    console.log(`No explicit TER keyword in ${filename}`);
  }
}

searchTerInWb('NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls');
searchTerInWb('6_sbi_all_schemes_2024_09.xlsx');
searchTerInWb('71_tata_all_schemes_2024_09.xlsx');
searchTerInWb('69_baroda_bnpparibas_2024_09.xls');
searchTerInWb('78_groww_monthly_portfolio_2024_09.xlsx');
searchTerInWb('PPFCF_PPFAS_Monthly_Portfolio_Report_September_30_2026.xlsx');
searchTerInWb('Monthly_HDFC_Large_Cap_Fund_30_September_2026.xlsx');
