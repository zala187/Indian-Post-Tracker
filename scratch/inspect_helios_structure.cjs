const xlsx = require('../backend/node_modules/xlsx');
const path = require('path');

const wb = xlsx.readFile(path.resolve('backend/data/verified-disclosures/47_helios_flexicap_2026_10.xlsx'));
console.log('Helios Flexicap sheets:', wb.SheetNames);
const ws = wb.Sheets[wb.SheetNames[0]];
const rows = xlsx.utils.sheet_to_json(ws, { header: 1, defval: '' });
console.log('Rows count:', rows.length);
for (let i = 0; i < Math.min(20, rows.length); i++) {
  const c = rows[i].filter(x => x !== '');
  if (c.length > 0) console.log(`Row ${i}:`, c);
}
