const xlsx = require('xlsx');
const path = require('path');
const fs = require('fs');

const filePath = path.join(__dirname, '..', 'data', 'verified-disclosures', '78_groww_monthly_portfolio_2024_09.xlsx');

console.log('File exists:', fs.existsSync(filePath));
const stats = fs.statSync(filePath);
console.log('File size:', stats.size);
console.log('File mtime:', stats.mtime);

const wb = xlsx.readFile(filePath);
console.log('Sheet names:', wb.SheetNames);
console.log('Workbook Props:', wb.Props);
console.log('Workbook Custprops:', wb.Custprops);

for (const sheetName of ['IB01', 'IB11']) {
  if (!wb.Sheets[sheetName]) {
    console.log(`Sheet ${sheetName} not found!`);
    continue;
  }
  const sheet = wb.Sheets[sheetName];
  console.log(`\n=== SHEET: ${sheetName} ===`);
  const range = xlsx.utils.decode_range(sheet['!ref'] || 'A1:A1');
  console.log(`Range: ${sheet['!ref']}`);

  // Print first 15 rows of the sheet
  for (let r = 0; r <= Math.min(range.e.r, 20); r++) {
    const rowValues = [];
    for (let c = 0; c <= Math.min(range.e.c, 10); c++) {
      const cell = sheet[xlsx.utils.encode_cell({ r, c })];
      if (cell && cell.v !== undefined) {
        rowValues.push(`[${xlsx.utils.encode_col(c)}${r+1}]: ${String(cell.v).trim()}`);
      }
    }
    if (rowValues.length > 0) {
      console.log(`Row ${r+1}: ${rowValues.join(' | ')}`);
    }
  }

  // Search the entire sheet for dates, "as on", "2024", "2026"
  console.log(`\nSearching sheet ${sheetName} for date indicators:`);
  for (let r = 0; r <= range.e.r; r++) {
    for (let c = 0; c <= range.e.c; c++) {
      const cell = sheet[xlsx.utils.encode_cell({ r, c })];
      if (cell && cell.v !== undefined) {
        const str = String(cell.v);
        if (str.includes('2024') || str.includes('2026') || str.toLowerCase().includes('as on') || str.toLowerCase().includes('portfolio as at') || str.toLowerCase().includes('date')) {
          console.log(`  Match at ${xlsx.utils.encode_col(c)}${r+1}: ${str.slice(0, 150)}`);
        }
      }
    }
  }
}
