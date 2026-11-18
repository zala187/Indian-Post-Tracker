const xlsx = require('../backend/node_modules/xlsx');
const path = require('path');

const filePath = path.resolve('backend/data/verified-disclosures/69_baroda_bnpparibas_2024_09.xls');
const wb = xlsx.readFile(filePath);

console.log('Searching for 2024 across all 48 sheets in', filePath);
let count2024 = 0;
let count2026 = 0;

for (const sheetName of wb.SheetNames) {
  const ws = wb.Sheets[sheetName];
  const rows = xlsx.utils.sheet_to_json(ws, { header: 1, defval: '' });
  for (let r = 0; r < rows.length; r++) {
    for (let c = 0; c < rows[r].length; c++) {
      const val = String(rows[r][c]);
      if (val.includes('2024')) {
        count2024++;
        if (count2024 <= 10) {
          const colLetter = xlsx.utils.encode_col(c);
          console.log(`[2024 MATCH] Sheet ${sheetName} Cell ${colLetter}${r+1}: "${val}"`);
        }
      }
      if (val.includes('2026')) {
        count2026++;
      }
    }
  }
}

console.log(`\nTOTAL '2024' occurrences across entire workbook: ${count2024}`);
console.log(`TOTAL '2026' occurrences across entire workbook: ${count2026}`);
