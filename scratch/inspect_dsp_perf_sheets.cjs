const path = require('path');
const xlsx = require('../backend/node_modules/xlsx');

const filePath = path.resolve('backend/data/evidence-closure-task25g/dsp_fund_performance_oct2026.xlsx');
const wb = xlsx.readFile(filePath);

for (const s of wb.SheetNames) {
  const ws = wb.Sheets[s];
  const data = xlsx.utils.sheet_to_json(ws, { header: 1 });
  console.log(`\n=================== Sheet: ${s} (Rows: ${data.length}) ===================`);
  for (let r = 0; r < Math.min(10, data.length); r++) {
    if (data[r] && data[r].length > 0) {
      console.log(`Row ${r+1}:`, data[r].slice(0, 8));
    }
  }
}
