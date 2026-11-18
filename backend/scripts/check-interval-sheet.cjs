const path = require('path');
const xlsx = require('xlsx');

const dir = path.join(__dirname, '../data/verified-disclosures');
const wb = xlsx.readFile(path.join(dir, 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls'));
const ws = wb.Sheets['Index'];
const rows = xlsx.utils.sheet_to_json(ws, { header: 1 });

console.log('Searching for Interval Fund in NIMF Index sheet:');
for (const r of rows) {
  const line = (r || []).join(' | ');
  if (/interval|quarterly/i.test(line)) {
    console.log('Match in NIMF Index:', r);
  }
}
