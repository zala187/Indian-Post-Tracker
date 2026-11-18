const fs = require('fs');
const path = require('path');
const xlsx = require(path.resolve(__dirname, '../backend/node_modules/xlsx'));

const filePath = path.resolve(__dirname, '../ICICI Prudential Balanced Advantage Fund.xlsx');
const wb = xlsx.readFile(filePath);
const wsBaf = wb.Sheets['BAF'];
const rows = xlsx.utils.sheet_to_json(wsBaf, { header: 1 });

// Inspect all 213 genuine ISIN holdings
const isinHoldings = [];
for (let i = 0; i < rows.length; i++) {
  const r = rows[i] || [];
  const col1 = r[1] != null ? String(r[1]).trim() : '';
  const isin = r[2] != null ? String(r[2]).trim() : '';
  const coupon = r[3] != null ? String(r[3]).trim() : '';
  const industry = r[4] != null ? String(r[4]).trim() : '';
  const qty = r[5];
  const mktVal = r[6];
  const pctNav = r[7];

  if (/^[A-Z]{2}[A-Z0-9]{9}[0-9]$/.test(isin)) {
    isinHoldings.push({
      rowIdx: i,
      col1,
      isin,
      coupon,
      industry,
      qty,
      mktVal,
      pctNav: typeof pctNav === 'number' ? pctNav : parseFloat(pctNav)
    });
  }
}

console.log('Total 12-char ISINs found:', isinHoldings.length);

// Let's breakdown by exact section
const equities = isinHoldings.filter(h => (h.rowIdx >= 12 && h.rowIdx <= 113) || h.rowIdx === 116);
const reits = isinHoldings.filter(h => h.rowIdx >= 6 && h.rowIdx <= 9);
const invits = isinHoldings.filter(h => h.rowIdx >= 254 && h.rowIdx <= 256);
const gsecs = isinHoldings.filter(h => h.rowIdx >= 125 && h.rowIdx <= 164);
const ncds = isinHoldings.filter(h => h.rowIdx >= 167 && h.rowIdx <= 212);
const ptcs = isinHoldings.filter(h => h.rowIdx >= 219 && h.rowIdx <= 222);
const cds = isinHoldings.filter(h => h.rowIdx >= 233 && h.rowIdx <= 235);
const tbills = isinHoldings.filter(h => h.rowIdx >= 240 && h.rowIdx <= 249);

console.log('Equities (rows 12-113 + 116):', equities.length);
console.log('REITs (rows 6-9):', reits.length);
console.log('InvITs (rows 254-256):', invits.length);
console.log('GSecs & SDLs (rows 125-164):', gsecs.length);
console.log('NCDs (rows 167-212):', ncds.length);
console.log('Securitized Debt PTCs (rows 219-222):', ptcs.length);
console.log('CDs (rows 233-235):', cds.length);
console.log('T-Bills (rows 240-249):', tbills.length);

const totalIsinSum = equities.length + reits.length + invits.length + gsecs.length + ncds.length + ptcs.length + cds.length + tbills.length;
console.log('Total verified sum:', totalIsinSum);

// Let's check GSecs detail: central gsecs vs SDLs
const centralGsecs = gsecs.filter(g => g.col1.toLowerCase().includes('government securities'));
const sdls = gsecs.filter(g => !g.col1.toLowerCase().includes('government securities'));
console.log(`Central G-Secs: ${centralGsecs.length}, State SDLs: ${sdls.length}`);

// Print the 4 footnote rows from the earlier 217 filter
const footnoteRows = [];
for (let i = 268; i < rows.length; i++) {
  const r = rows[i] || [];
  const col1 = r[1] != null ? String(r[1]).trim() : '';
  const isin = r[2] != null ? String(r[2]).trim() : '';
  if (col1.toLowerCase().includes('total') || col1.toLowerCase().includes('nav') || col1.toLowerCase().includes('net assets')) continue;
  if (isin && isin.length > 5) {
    footnoteRows.push({ rowIdx: i, col1, isin, val: r[6] });
  }
}
console.log('\nFootnote rows captured in 217 filter:', footnoteRows);
