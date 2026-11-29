const xlsx = require('xlsx');

const barodaWb = xlsx.readFile('backend/data/verified-disclosures/69_baroda_bnpparibas_2024_09.xls');
const ws = barodaWb.Sheets['T0ME41'];
const rows = xlsx.utils.sheet_to_json(ws, { header: 1 });

console.log('=== T0ME41 (Childrens Fund) Rows ===');
let inSecs = false;
const positions = [];
for (let r = 0; r < rows.length; r++) {
  const row = rows[r];
  if (!row || row.length === 0) continue;
  const col0 = String(row[0] || '').trim();
  const col1 = String(row[1] || '').trim();
  const col2 = String(row[2] || '').trim();
  const col3 = String(row[3] || '').trim();

  if (col1.includes('Name of the Instrument')) {
    inSecs = true;
    continue;
  }
  if (!inSecs) continue;

  if (col0 === 'GRAND TOTAL' || col1 === 'GRAND TOTAL') {
    console.log(`GRAND TOTAL at row ${r}:`, row.filter(x => x !== undefined && x !== null));
    break;
  }

  // Check if position row
  const isin = col2.startsWith('IN') ? col2 : (col1.startsWith('IN') ? col1 : null);
  const name = isin === col2 ? col1 : (isin === col1 ? col2 : col1);
  const mktVal = parseFloat(row[5]);
  const pct = parseFloat(row[6]);

  if (isin && !isNaN(mktVal)) {
    positions.push({ rowIdx: r, name, isin, qty: row[4], mktVal, pct });
  } else if (col0.includes('TREPS') || col1.includes('TREPS') || col0.includes('Receivables') || col1.includes('Receivables') || col0.includes('Repo') || col1.includes('Repo')) {
    console.log(`Cash / NCA at row ${r}:`, row.filter(x => x !== undefined && x !== null));
    positions.push({ rowIdx: r, name: col0 || col1, isin: 'CASH', qty: row[4] || 0, mktVal: row[5] || row[4] || row[2], pct: row[6] || row[5] || row[3] });
  } else if (col0.includes('Total') || col1.includes('Total') || col0.includes('Sub Total') || col1.includes('Sub Total')) {
    console.log(`Subtotal row ${r}:`, row.filter(x => x !== undefined && x !== null));
  }
}

console.log(`Extracted positions: ${positions.length}`);
console.log('Sample first 5:');
console.table(positions.slice(0, 5));
console.log('Sample last 5:');
console.table(positions.slice(-5));
