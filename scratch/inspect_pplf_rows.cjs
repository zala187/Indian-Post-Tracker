const xlsx = require('../backend/node_modules/xlsx');
const path = require('path');

const pplfPath = path.resolve('backend/data/verified-disclosures/PPLF_PPFAS_Monthly_Portfolio_Report_September_30_2026.xlsx');
const wb = xlsx.readFile(pplfPath);
const ws = wb.Sheets['PPLF'];
const rows = xlsx.utils.sheet_to_json(ws, { header: 1, defval: '' });
console.log('Total rows:', rows.length);
for (let r = 0; r < Math.min(rows.length, 25); r++) {
  const line = (rows[r] || []).filter(c => c !== '');
  if (line.length > 0) console.log(`R${r}:`, JSON.stringify(line));
}
// Check bottom rows for notes or metadata
console.log('\nBottom rows:');
for (let r = Math.max(0, rows.length - 20); r < rows.length; r++) {
  const line = (rows[r] || []).filter(c => c !== '');
  if (line.length > 0) console.log(`R${r}:`, JSON.stringify(line));
}
