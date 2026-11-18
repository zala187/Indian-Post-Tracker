const xlsx = require('xlsx');
const path = require('path');
const wb = xlsx.readFile(path.resolve(__dirname, '../data/verified-disclosures/NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls'));
const ws = wb.Sheets['NE'];
const rows = xlsx.utils.sheet_to_json(ws, { header: 1 });

console.log('--- ALL ROWS IN NE ---');
let count = 0;
for (let i = 0; i < rows.length; i++) {
  const r = rows[i];
  if (!r || r.length === 0) continue;
  const rowStr = r.join(' ');
  if (/grand total/i.test(rowStr)) {
    console.log(`Grand total at row ${i + 1}`);
    break;
  }
  const isinRegex = /^[A-Z]{2}[A-Z0-9]{9}\d$/i;
  const hasIsin = r.some(c => typeof c === 'string' && isinRegex.test(c.trim()));
  const isCash = /treps|triparty|reverse repo|net receivable|net current|cash margin/i.test(rowStr);
  if (hasIsin || isCash) {
    count++;
    if (isCash) {
      console.log(`Cash item ${count} at row ${i + 1}:`, r[0], r[1], r[2], r[3], r[4], r[5], r[6]);
    }
  }
}
console.log(`Total items in NE: ${count}`);
