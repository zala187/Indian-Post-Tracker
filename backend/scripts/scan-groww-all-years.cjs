const xlsx = require('xlsx');
const path = require('path');

const filePath = path.join(__dirname, '..', 'data', 'verified-disclosures', '78_groww_monthly_portfolio_2024_09.xlsx');
const wb = xlsx.readFile(filePath);

console.log('Total sheets:', wb.SheetNames.length);

let totalMatches2024 = 0;
let totalMatches2026 = 0;
const sampleMatches2024 = [];
const sampleMatches2026 = [];

for (const name of wb.SheetNames) {
  const sheet = wb.Sheets[name];
  if (!sheet['!ref']) continue;
  const range = xlsx.utils.decode_range(sheet['!ref']);
  for (let r = 0; r <= range.e.r; r++) {
    for (let c = 0; c <= range.e.c; c++) {
      const cell = sheet[xlsx.utils.encode_cell({ r, c })];
      if (!cell || cell.v === undefined) continue;
      const str = String(cell.v);
      if (str.includes('2024')) {
        totalMatches2024++;
        if (sampleMatches2024.length < 10) {
          sampleMatches2024.push(`Sheet ${name} [${xlsx.utils.encode_col(c)}${r+1}]: ${str.slice(0, 100)}`);
        }
      }
      if (str.includes('2026')) {
        totalMatches2026++;
        if (sampleMatches2026.length < 10) {
          sampleMatches2026.push(`Sheet ${name} [${xlsx.utils.encode_col(c)}${r+1}]: ${str.slice(0, 100)}`);
        }
      }
    }
  }
}

console.log(`Total 2024 occurrences across all sheets: ${totalMatches2024}`);
console.log('Sample 2024 matches:', sampleMatches2024);
console.log(`Total 2026 occurrences across all sheets: ${totalMatches2026}`);
console.log('Sample 2026 matches:', sampleMatches2026);
