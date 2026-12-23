/**
 * PROMPT 6B - Step 3: Exact 56-Position Extraction of Tata October 2026
 */

const xlsx = require('xlsx');

const filePath = 'backend/data/evidence-closure-task25g/tata_all_schemes_2026_10.xlsx';
const wb = xlsx.readFile(filePath);
const ws = wb.Sheets['TCORPBF'];
const data = xlsx.utils.sheet_to_json(ws, { header: 1 });

const totalAumLakhs = 262880.04761175;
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
  if (name === 'DEBT INSTRUMENTS' || name === '(I) GOVERNMENT SECURITIES' || name === '(II) STATE GOVERNMENT SECURITIES' || name.includes('BONDS') || name.includes('COMMERCIAL') || name.includes('CERTIFICATE') || name.includes('BILLS')) continue;

  if (isNaN(mktVal) && isNaN(pct)) continue;

  let finalIsin = isin;
  let assetType = 'DEBT';

  if (name === '(I) TREPS') {
    finalIsin = 'SYN-TREPS-MKT';
    assetType = 'CASH_EQUIVALENT';
  } else if (name === 'J) REPO') {
    finalIsin = 'SYN-REPO-MKT';
    assetType = 'CASH_EQUIVALENT';
  } else if (name === 'CASH / NET CURRENT ASSET') {
    finalIsin = 'SYN-NET-RECEIVABLES';
    assetType = 'CASH_EQUIVALENT';
  } else if (name.includes('AIF') || (isin && isin.startsWith('INF'))) {
    assetType = 'MUTUAL_FUND_UNIT';
  }

  if (finalIsin) {
    positions.push({
      row: r,
      name,
      isin: finalIsin,
      assetType,
      sector: rating || (assetType === 'CASH_EQUIVALENT' ? 'Money Market' : 'Fixed Income'),
      quantity: qty,
      marketValLakhs: mktVal,
      marketValInr: Math.round(mktVal * 100000 * 100) / 100,
      percentageOfNav: Math.round(pct * 1000) / 1000
    });
  }
}

console.log(`Extracted total positions: ${positions.length}`);
const sumVal = positions.reduce((s, p) => s + p.marketValLakhs, 0);
const sumPct = positions.reduce((s, p) => s + p.percentageOfNav, 0);

console.log(`Sum of Market Value: ₹${sumVal.toFixed(4)} Lakhs (Expected: ₹${totalAumLakhs.toFixed(4)} Lakhs)`);
console.log(`Delta: ${(sumVal - totalAumLakhs).toFixed(6)} Lakhs`);
console.log(`Sum of Percentage of NAV: ${sumPct.toFixed(4)}%`);

const typeCounts = {};
positions.forEach(p => {
  typeCounts[p.assetType] = (typeCounts[p.assetType] || 0) + 1;
});
console.log('Asset Type Counts:', typeCounts);
