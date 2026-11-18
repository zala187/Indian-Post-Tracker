const xlsx = require('xlsx');
const path = require('path');

const wbPath = path.resolve(__dirname, '../data/verified-disclosures/69_baroda_bnpparibas_2024_09.xls');
const wb = xlsx.readFile(wbPath);
const sheet = wb.Sheets['YR54'];
const rows = xlsx.utils.sheet_to_json(sheet, { header: 1, raw: true });

let sumVal = 0;
let sumWt = 0;
let items = [];

for (let r = 6; r <= 76; r++) {
  const row = rows[r];
  if (!row || row.length === 0) continue;
  const col0 = row[0] ? String(row[0]).trim() : '';
  const col1 = row[1] ? String(row[1]).trim() : '';
  const col3 = row[3] ? String(row[3]).trim() : '';

  if (col1 === 'Sub Total' || col1 === 'Total' || col1 === '(b) Unlisted') continue;

  // Listed equities
  if (r >= 6 && r <= 56) {
    const isin = col3;
    const name = col1;
    const qty = row[5];
    const valLakhs = row[6];
    const wt = row[7] * 100;
    items.push({ type: 'EQUITY', isin, name, qty, valLakhs, wt, row: r + 1 });
    sumVal += valLakhs;
    sumWt += wt;
  } else if (r === 63 || r === 64) {
    // Derivatives
    const name = col1;
    const qty = row[5];
    const valLakhs = row[6];
    const wt = row[7] * 100;
    items.push({ type: 'DERIVATIVE', isin: 'FUT-' + col0, name, qty, valLakhs, wt, row: r + 1 });
    sumVal += valLakhs;
    sumWt += wt;
  } else if (r === 69) {
    // T-Bill
    const isin = col3;
    const name = col1;
    const qty = row[5];
    const valLakhs = row[6];
    const wt = row[7] * 100;
    items.push({ type: 'DEBT', isin, name, qty, valLakhs, wt, row: r + 1 });
    sumVal += valLakhs;
    sumWt += wt;
  } else if (r === 73) {
    // TREPS
    const name = col1;
    const valLakhs = row[6];
    const wt = row[7] * 100;
    items.push({ type: 'CASH_EQUIVALENT', isin: 'SYN-CCIL-TREPS', name, qty: null, valLakhs, wt, row: r + 1 });
    sumVal += valLakhs;
    sumWt += wt;
  } else if (r === 76) {
    // Net Receivables
    const name = col0 || col1;
    const valLakhs = row[6];
    const wt = row[7] * 100;
    items.push({ type: 'CASH_EQUIVALENT', isin: 'SYN-NET-RECEIVABLES', name, qty: null, valLakhs, wt, row: r + 1 });
    sumVal += valLakhs;
    sumWt += wt;
  }
}

console.log(`Total constituent holdings: ${items.length}`);
console.log(`Sum of Values: ${sumVal.toFixed(2)} Lakhs (Grand Total: 176236.72 Lakhs)`);
console.log(`Difference in Value: ${(sumVal - 176236.72).toFixed(6)} Lakhs`);
console.log(`Sum of Weights: ${sumWt.toFixed(4)}%`);
console.log(`Difference in Weight: ${(sumWt - 100.0).toFixed(4)}%`);
console.log('\nBreakdown by type:');
const byType = {};
for (const it of items) {
  byType[it.type] = (byType[it.type] || 0) + 1;
}
console.log(byType);
