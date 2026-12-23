const xlsx = require('xlsx');

const wb = xlsx.readFile('backend/data/verified-disclosures/49_zerodha_nifty50etf_2026_10.xlsx');
const ws = wb.Sheets['ZEN50'];
const data = xlsx.utils.sheet_to_json(ws, { header: 1 });

let eqVal = 0;
let eqPct = 0;
let eqCount = 0;
for (let r = 7; r <= 56; r++) {
  const row = data[r];
  if (row && row[2]) { // ISIN
    eqCount++;
    eqVal += parseFloat(row[5]);
    eqPct += parseFloat(row[6]);
  }
}
const trepsVal = parseFloat(data[94][5]);
const trepsPct = parseFloat(data[94][6]);
const ncaVal = parseFloat(data[98][4]); // note: column offset in row 98
const ncaPct = parseFloat(data[98][5]);

console.log('Equities count:', eqCount, 'Val:', eqVal, 'Pct:', eqPct);
console.log('Row 94 TREPS:', data[94]);
console.log('Row 98 NCA:', data[98]);
console.log('Row 101 Grand Total:', data[101]);

const grandTotalVal = parseFloat(data[101][4] || data[101][5]);
console.log('Grand Total AUM:', grandTotalVal);
console.log('Sum of components val:', eqVal + trepsVal + parseFloat(data[98][4]));
console.log('Difference:', (eqVal + trepsVal + parseFloat(data[98][4])) - grandTotalVal);
