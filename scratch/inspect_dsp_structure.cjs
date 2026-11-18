const xlsx = require('../backend/node_modules/xlsx');
const path = require('path');

const wb = xlsx.readFile(path.resolve('backend/data/verified-disclosures/12_dsp_statutory_debt_2026_10.xlsx'));
console.log('DSP Sheets count:', wb.SheetNames.length);
console.log('DSP Sheets:', wb.SheetNames);

for (const sName of wb.SheetNames.slice(0, 3)) {
  const ws = wb.Sheets[sName];
  const rows = xlsx.utils.sheet_to_json(ws, { header: 1, defval: '' });
  console.log(`\n--- Sheet: ${sName} (rows: ${rows.length}) ---`);
  for (let i = 0; i < Math.min(10, rows.length); i++) {
    const nonEmpties = rows[i].filter(c => c !== '');
    if (nonEmpties.length > 0) {
      console.log(`Row ${i}:`, nonEmpties.slice(0, 8));
    }
  }
}
