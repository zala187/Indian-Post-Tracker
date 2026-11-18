const path = require('path');
const xlsx = require('../backend/node_modules/xlsx');

const filePath = path.resolve(__dirname, '../backend/data/evidence-closure-task25g/dsp_fund_performance_oct2026.xlsx');
const wb = xlsx.readFile(filePath);

console.log('Sheets in dsp_fund_performance_oct2026.xlsx:');
console.log(wb.SheetNames);

for (const sName of wb.SheetNames) {
  const ws = wb.Sheets[sName];
  console.log(`\nSheet: ${sName}, Range: ${ws['!ref']}`);
  const rows = xlsx.utils.sheet_to_json(ws, { header: 1, raw: false });
  for (let r = 0; r < Math.min(rows.length, 15); r++) {
    if (rows[r] && rows[r].some(c => c)) {
      console.log(`Row ${r + 1}:`, rows[r].slice(0, 10));
    }
  }
}
