const path = require('path');
const xlsx = require('xlsx');

const dir = path.resolve(__dirname, '../data/verified-disclosures');

function checkSheet(file, sheetName) {
  const wb = xlsx.readFile(path.join(dir, file));
  const ws = wb.Sheets[sheetName || wb.SheetNames[0]];
  const rows = xlsx.utils.sheet_to_json(ws, { header: 1 });
  console.log(`=== ${file} [${sheetName || wb.SheetNames[0]}] ===`);
  for (let i = 0; i < rows.length; i++) {
    const line = (rows[i] || []).filter(c => c !== null && c !== undefined && String(c).trim() !== '').join(' | ');
    if (/benchmark|manager|expense ratio|ter|grand total|total net assets/i.test(line)) {
      console.log(`  Row ${i}: ${line.slice(0, 140)}`);
    }
  }
  console.log('');
}

checkSheet('PPTSF_PPFAS_Monthly_Portfolio_Report_September_30_2026.xlsx');
checkSheet('PPCHF_PPFAS_Monthly_Portfolio_Report_September_30_2026.xlsx');
checkSheet('PPLF_PPFAS_Monthly_Portfolio_Report_September_30_2026.xlsx');
checkSheet('sbi-focused-fund-monthly-portfolio---september-2026.xlsx');
checkSheet('sbi-large-midcap-fund-monthly-portfolio---september-2026.xlsx');
checkSheet('YO13_Motilal_Nasdaq100_FoF_September_2026.xlsx');
