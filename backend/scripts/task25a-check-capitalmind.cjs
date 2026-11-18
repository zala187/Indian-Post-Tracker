const path = require('path');
const xlsx = require('xlsx');

const dir = path.resolve(__dirname, '../data/verified-disclosures');
const wb = xlsx.readFile(path.join(dir, '62_capitalmind_cmflexi_2024_09.xlsx'));
const ws = wb.Sheets[wb.SheetNames[0]];
const rows = xlsx.utils.sheet_to_json(ws, { header: 1 });
console.log('=== Capitalmind rows (first 30 and last 20) ===');
rows.slice(0, 30).forEach((r, idx) => console.log(`Row ${idx}:`, (r || []).slice(0, 6).join(' | ')));
console.log('--- Last 20 rows ---');
rows.slice(-20).forEach((r, idx) => console.log(`Row ${rows.length - 20 + idx}:`, (r || []).slice(0, 6).join(' | ')));
