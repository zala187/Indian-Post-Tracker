const path = require('path');
const xlsx = require(path.resolve(__dirname, '../node_modules/xlsx'));

function excelDateToJS(serial) {
  const utc_days = Math.floor(serial - 25569);
  const utc_value = utc_days * 86400;
  const date_info = new Date(utc_value * 1000);
  return date_info.toISOString().split('T')[0];
}

console.log('Excel serial 45565 to date:', excelDateToJS(45565));

// Check Baroda, Groww, SBI, Tata, Monarch, PPFAS, Nippon, HDFC, Motilal, Capitalmind
const filesToCheck = [
  '6_sbi_all_schemes_2024_09.xlsx',
  '71_tata_all_schemes_2024_09.xlsx',
  '69_baroda_bnpparibas_2024_09.xls',
  '78_groww_monthly_portfolio_2024_09.xlsx',
  '93_monarch_overnight_2024_09.xls',
  '62_capitalmind_cmflexi_2024_09.xlsx',
  'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls',
  'PPFCF_PPFAS_Monthly_Portfolio_Report_September_30_2026.xlsx',
  'Monthly_HDFC_Large_Cap_Fund_30_September_2026.xlsx',
  'Monthly_HDFC_Mid_Cap_Fund_30_September_2026.xlsx',
  'YO13_Motilal_Nasdaq100_FoF_September_2026.xlsx'
];

const dir = path.resolve(__dirname, '../data/verified-disclosures');

for (const f of filesToCheck) {
  const p = path.join(dir, f);
  const wb = xlsx.readFile(p);
  console.log(`\n======================================================`);
  console.log(`FILE: ${f}`);
  console.log(`Total sheets: ${wb.SheetNames.length}`);
  
  // Sample up to 3 non-index sheets
  const candidateSheets = wb.SheetNames.filter(s => !/index|history|risk/i.test(s)).slice(0, 3);
  for (const s of candidateSheets) {
    const ws = wb.Sheets[s];
    const rows = xlsx.utils.sheet_to_json(ws, { header: 1 });
    console.log(`  --- Sheet: ${s} ---`);
    for (let r = 0; r < Math.min(10, rows.length); r++) {
      const row = rows[r] || [];
      for (let c = 0; c < row.length; c++) {
        const val = row[c];
        if (typeof val === 'number' && val > 40000 && val < 55000) {
          console.log(`    R${r}C${c} (Numeric Date): ${val} -> ${excelDateToJS(val)}`);
        } else if (val && typeof val === 'string' && /sep|202[0-9]|as on|statement/i.test(val)) {
          console.log(`    R${r}C${c} (Text Date): ${val.trim()}`);
        }
      }
    }
  }
}
