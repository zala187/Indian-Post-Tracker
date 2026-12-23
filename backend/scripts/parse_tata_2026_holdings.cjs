/**
 * PROMPT 6B - Step 2: Parse and inspect all holdings rows in TCORPBF (October 2026)
 */

const xlsx = require('xlsx');

const filePath = 'backend/data/evidence-closure-task25g/tata_all_schemes_2026_10.xlsx';
const wb = xlsx.readFile(filePath);
const ws = wb.Sheets['TCORPBF'];
const data = xlsx.utils.sheet_to_json(ws, { header: 1 });

console.log('Row 21 columns:', data[21]);

let debtCount = 0;
let totalVal = 0;
let totalPct = 0;
const positions = [];

for (let r = 26; r <= 112; r++) {
  const row = data[r];
  if (!row) continue;
  const name = row[1] ? String(row[1]).trim() : '';
  const isin = row[4] ? String(row[4]).trim() : null;
  const rating = row[3] ? String(row[3]).trim() : null;
  const qty = row[5] !== undefined && typeof row[5] === 'number' ? row[5] : null;
  const mktVal = parseFloat(row[6]);
  const pct = parseFloat(row[7]);

  if (name.includes('TOTAL') || name.includes('Total') || name === 'NET ASSETS' || name === 'EQUITY & EQUITY RELATED' || name.startsWith('A)') || name.startsWith('B)')) continue;
  if (name === 'DEBT INSTRUMENTS' || name.startsWith('(I)') || name.startsWith('(II)') || name.includes('BONDS') || name.includes('COMMERCIAL') || name.includes('CERTIFICATE') || name.includes('BILLS')) continue;

  if (isNaN(mktVal) && isNaN(pct)) continue;

  // Let's print out what this row is
  positions.push({
    row: r,
    name,
    rating,
    isin,
    qty,
    mktVal,
    pct
  });
}

console.log(`Extracted ${positions.length} candidate holding rows:`);
positions.forEach((p, idx) => {
  if (idx < 10 || idx > positions.length - 10) {
    console.log(`  Row ${p.row}: [ISIN=${p.isin || 'NO-ISIN'}] ${p.name} | Rating=${p.rating} | Val=${p.mktVal} L | Pct=${p.pct}%`);
  }
});

const sumVal = positions.reduce((s, p) => s + (p.mktVal || 0), 0);
const sumPct = positions.reduce((s, p) => s + (p.pct || 0), 0);
console.log(`\nSum of extracted market values: ₹${sumVal.toFixed(4)} Lakhs (₹${(sumVal / 100).toFixed(4)} Cr)`);
console.log(`Sum of extracted weights: ${sumPct.toFixed(4)}%`);
console.log(`Reported Net Assets (Row 113): ₹262880.0476 Lakhs (₹2628.8005 Cr)`);
console.log(`Delta: ${(sumVal - 262880.04761175).toFixed(4)} Lakhs`);
