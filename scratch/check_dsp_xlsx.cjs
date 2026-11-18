const fs = require('fs');
const path = require('path');

const xlsxPath = path.resolve('backend/data/evidence-closure-task25g/dsp_fund_performance_oct2026.xlsx');
console.log('XLSX Path:', xlsxPath);
console.log('Exists:', fs.existsSync(xlsxPath));

if (fs.existsSync(xlsxPath)) {
  const xlsx = require('../backend/node_modules/xlsx');
  const wb = xlsx.readFile(xlsxPath);
  console.log('Sheet names:', wb.SheetNames);
  for (const sheetName of wb.SheetNames) {
    const data = xlsx.utils.sheet_to_json(wb.Sheets[sheetName], { header: 1 });
    for (const row of data) {
      const rowStr = JSON.stringify(row);
      if (rowStr.toLowerCase().includes('khudania') || rowStr.toLowerCase().includes('liquid') || rowStr.toLowerCase().includes('mundhra')) {
        console.log(`[${sheetName}] Match:`, rowStr.substring(0, 200));
      }
    }
  }
}
