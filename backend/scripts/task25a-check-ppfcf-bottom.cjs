const path = require('path');
const xlsx = require('xlsx');

const dir = path.resolve(__dirname, '../data/verified-disclosures');
const wb = xlsx.readFile(path.join(dir, 'PPFCF_PPFAS_Monthly_Portfolio_Report_September_30_2026.xlsx'));
const ws = wb.Sheets['PPFCF'];
const rows = xlsx.utils.sheet_to_json(ws, { header: 1 });

for (let i = 280; i < rows.length; i++) {
  const line = (rows[i] || []).filter(c => c !== null && c !== undefined && String(c).trim() !== '').join(' | ');
  if (line) console.log(`Row ${i}: ${line}`);
}
