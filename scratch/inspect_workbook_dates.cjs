const path = require('path');
const XLSX = require(path.resolve(__dirname, '../backend/node_modules/xlsx'));

const filesToCheck = [
  { name: 'PPFAS Flexi Cap', file: 'backend/data/verified-disclosures/PPFCF_PPFAS_Monthly_Portfolio_Report_September_30_2026.xlsx' },
  { name: 'HDFC Mid Cap', file: 'backend/data/verified-disclosures/Monthly_HDFC_Mid_Cap_Fund_30_September_2026.xlsx' },
  { name: 'Nippon Growth Mid Cap', file: 'backend/data/verified-disclosures/NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls' },
  { name: 'SBI Large Cap', file: 'backend/data/verified-disclosures/sbi-large-cap-fund-monthly-portfolio---september-2026.xlsx' },
  { name: 'Tata Liquid Fund', file: 'backend/data/verified-disclosures/71_tata_all_schemes_2024_09.xlsx' },
  { name: 'Baroda BNP Paribas', file: 'backend/data/verified-disclosures/69_baroda_bnpparibas_2024_09.xls' },
  { name: 'Groww ELSS', file: 'backend/data/verified-disclosures/78_groww_monthly_portfolio_2024_09.xlsx' },
  { name: 'Samco ELSS', file: 'backend/data/verified-disclosures/44_samco_elss_2026_10.xlsx' },
  { name: 'DSP Statutory Debt', file: 'backend/data/verified-disclosures/12_dsp_statutory_debt_2026_10.xlsx' },
  { name: 'Quantum All Schemes', file: 'backend/data/verified-disclosures/21_quantum_all_schemes_2026_10.xlsx' }
];

console.log('=== INSPECTING INTERNAL WORKBOOK REPORTING DATES ===\n');

filesToCheck.forEach(item => {
  try {
    const wb = XLSX.readFile(item.file);
    const firstSheet = wb.Sheets[wb.SheetNames[0]];
    const rows = XLSX.utils.sheet_to_json(firstSheet, { header: 1 });
    let dateFound = [];
    for (let r = 0; r < Math.min(30, rows.length); r++) {
      const s = JSON.stringify(rows[r] || '');
      if (s.includes('2024') || s.includes('2026') || s.toLowerCase().includes('as on') || s.toLowerCase().includes('september') || s.toLowerCase().includes('october')) {
        dateFound.push(`Row ${r+1}: ${s}`);
      }
    }
    console.log(`[${item.name}] File: ${path.basename(item.file)}`);
    console.log(`  Sheet count: ${wb.SheetNames.length} | First sheet: "${wb.SheetNames[0]}"`);
    if (dateFound.length) {
      console.log(`  Date text in first sheet:`);
      dateFound.slice(0, 3).forEach(d => console.log(`    ${d}`));
    } else {
      console.log(`  No date found in first 30 rows of first sheet.`);
    }
    console.log('');
  } catch (err) {
    console.log(`[${item.name}] Error reading ${item.file}:`, err.message);
  }
});
