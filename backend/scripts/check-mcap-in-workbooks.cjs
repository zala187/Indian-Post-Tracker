const xlsx = require('xlsx');

const nimfFile = 'backend/data/verified-disclosures/NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls';
const wb = xlsx.readFile(nimfFile);
console.log('NIMF sheets:', wb.SheetNames.slice(0, 10));

const sheet = wb.Sheets['LC']; // Large Cap
const rows = xlsx.utils.sheet_to_json(sheet, { header: 1 });
console.log('LC Header row 1-5:');
for (let i = 0; i < Math.min(rows.length, 6); i++) {
  console.log(`Row ${i}:`, rows[i]);
}

const sbiFile = 'backend/data/verified-disclosures/sbi-large-midcap-fund-monthly-portfolio---september-2026.xlsx';
const wbSbi = xlsx.readFile(sbiFile);
console.log('SBI sheets:', wbSbi.SheetNames);
const sbiRows = xlsx.utils.sheet_to_json(wbSbi.Sheets['SLMF'], { header: 1 });
for (let i = 0; i < Math.min(sbiRows.length, 6); i++) {
  console.log(`SBI Row ${i}:`, sbiRows[i]);
}
