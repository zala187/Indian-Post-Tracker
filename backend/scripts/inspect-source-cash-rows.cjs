const xlsx = require('xlsx');
const path = require('path');

// 1. PPFAS
const ppfasPplf = 'backend/data/verified-disclosures/PPLF_PPFAS_Monthly_Portfolio_Report_September_30_2026.xlsx';
const wbPplf = xlsx.readFile(ppfasPplf);
const sheetPplf = wbPplf.Sheets['PPLF'];
const pplfRows = xlsx.utils.sheet_to_json(sheetPplf, { header: 1 });
console.log('=== PPFAS LIQUID FUND (PPLF) CASH / REPO ROWS ===');
pplfRows.forEach((r, idx) => {
  const str = JSON.stringify(r);
  if (str.includes('TRP') || str.includes('REP') || str.includes('Net Current') || str.includes('Receivable')) {
    console.log(`Row ${idx + 1}:`, r);
  }
});

// 2. SBI Focused
const sbiFoc = 'backend/data/verified-disclosures/sbi-focused-fund-monthly-portfolio---september-2026.xlsx';
const wbSbi = xlsx.readFile(sbiFoc);
const sheetSbi = wbSbi.Sheets['SFEF'];
const sbiRows = xlsx.utils.sheet_to_json(sheetSbi, { header: 1 });
console.log('\n=== SBI FOCUSED FUND (SFEF) TREPS / MARGIN / NCA ROWS ===');
sbiRows.forEach((r, idx) => {
  const str = JSON.stringify(r);
  if (str.includes('TREPS') || str.includes('Margin') || str.includes('Net Current') || str.includes('Receivable')) {
    console.log(`Row ${idx + 1}:`, r);
  }
});

// 3. Nippon Small Cap
const nimf = 'backend/data/verified-disclosures/NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls';
const wbNimf = xlsx.readFile(nimf);
const sheetNimf = wbNimf.Sheets['SC'];
const nimfRows = xlsx.utils.sheet_to_json(sheetNimf, { header: 1 });
console.log('\n=== NIPPON SMALL CAP (SC) TREPS / MARGIN / NCA ROWS ===');
nimfRows.forEach((r, idx) => {
  const str = JSON.stringify(r);
  if (str.includes('Repo') || str.includes('CCIL') || str.includes('Net Current') || str.includes('Receivable')) {
    console.log(`Row ${idx + 1}:`, r);
  }
});
