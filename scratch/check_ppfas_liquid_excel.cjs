const fs = require('fs');
const path = require('path');
const xlsx = require('../backend/node_modules/xlsx');

const file = path.resolve('backend/data/verified-disclosures/PPLF_PPFAS_Monthly_Portfolio_Report_September_30_2026.xlsx');
if (fs.existsSync(file)) {
  const wb = xlsx.readFile(file);
  console.log('PPFAS Liquid workbook sheets:', wb.SheetNames);
  const ws = wb.Sheets[wb.SheetNames[0]];
  const data = xlsx.utils.sheet_to_json(ws, { header: 1, defval: '' });
  console.log('Total rows:', data.length);
  for (let r = 0; r < data.length; r++) {
    const rowStr = data[r].join(' | ');
    if (rowStr.toLowerCase().includes('benchmark') || rowStr.toLowerCase().includes('crisil') || rowStr.toLowerCase().includes('risk')) {
      console.log(`Row ${r + 1}: ${rowStr}`);
    }
  }
} else {
  console.log('File does not exist.');
}
