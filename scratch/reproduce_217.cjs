const xlsx = require('../backend/node_modules/xlsx');
const path = require('path');

const filePath = path.resolve(__dirname, 'ICICI Prudential Balanced Advantage Fund.xlsx');
const wb = xlsx.readFile(filePath);
const ws = wb.Sheets['BAF'];
const rows = xlsx.utils.sheet_to_json(ws, { header: 1 });

const holdings = [];
for (let i = 4; i < rows.length; i++) {
  const row = rows[i];
  if (!row || row.length === 0) continue;

  const col1 = String(row[1] || '').trim();
  const isin = String(row[2] || '').trim();
  const qty = row[5];
  const marketVal = row[6];
  const weight = row[7];

  // In parse_baf_sections.cjs:
  if (col1 && (!isin || isin === '') && (!qty || qty === '') && isNaN(Number(qty))) {
    continue;
  }
  if (col1.toLowerCase().includes('total') || col1.toLowerCase().includes('nav') || col1.toLowerCase().includes('net assets')) {
    continue;
  }
  if (isin && isin.length > 5) {
    holdings.push({ rowIdx: i, col1, isin, qty, marketVal, weight });
  }
}

console.log('Total holdings in parse_baf_sections.cjs:', holdings.length);
holdings.forEach((h, idx) => {
  const isValidIsin = /^[A-Z]{2}[A-Z0-9]{9}\d$/.test(h.isin);
  if (!isValidIsin) {
    console.log(`Non-standard ISIN at [${idx+1}] Row ${h.rowIdx}: col1="${h.col1}" | isin="${h.isin}" | val=${h.marketVal} | w=${h.weight}`);
  }
});
