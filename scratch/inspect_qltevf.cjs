const xlsx = require('../backend/node_modules/xlsx');
const path = require('path');

const wb = xlsx.readFile(path.resolve('backend/data/verified-disclosures/21_quantum_all_schemes_2026_10.xlsx'));
const ws = wb.Sheets['QLTEVF'];
const rows = xlsx.utils.sheet_to_json(ws, { header: 1, defval: '' });
for (let i = 8; i < 20; i++) {
  const c = rows[i].filter(x => x !== '');
  if (c.length > 0) console.log(`Row ${i}:`, c);
}
