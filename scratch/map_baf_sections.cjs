const fs = require('fs');
const path = require('path');
const xlsx = require(path.resolve(__dirname, '../backend/node_modules/xlsx'));

const filePath = path.resolve(__dirname, '../ICICI Prudential Balanced Advantage Fund.xlsx');
const wb = xlsx.readFile(filePath);
const wsBaf = wb.Sheets['BAF'];
const rows = xlsx.utils.sheet_to_json(wsBaf, { header: 1 });

console.log('--- DETAILED SECTION MAPPING (Rows 4 to 267) ---');

let currentMajor = '';
let currentSub = '';

const allParsed = [];

for (let i = 4; i <= 267; i++) {
  const r = rows[i] || [];
  const col1 = r[1] != null ? String(r[1]).trim() : '';
  const isin = r[2] != null ? String(r[2]).trim() : '';
  const coupon = r[3] != null ? String(r[3]).trim() : '';
  const industry = r[4] != null ? String(r[4]).trim() : '';
  const qty = r[5];
  const mktVal = r[6];
  const pctNav = r[7];

  const hasIsin = /^[A-Z]{2}[A-Z0-9]{9}[0-9]$/.test(isin);

  allParsed.push({
    rowIdx: i,
    col1,
    isin,
    hasIsin,
    coupon,
    industry,
    qty,
    mktVal,
    pctNav
  });
}

// Print all non-holding rows (headers, subheaders, totals)
console.log('\n--- Non-ISIN rows between 4 and 267 ---');
allParsed.filter(r => !r.hasIsin).forEach(r => {
  console.log(`Row ${r.rowIdx}: col1="${r.col1}" | mktVal=${r.mktVal} | pctNav=${r.pctNav}`);
});

console.log('\n--- Breakdown of 213 Valid ISIN Holdings by Row Ranges ---');
let currentCategory = 'Unknown';
const categorizedHoldings = [];

for (const r of allParsed) {
  if (!r.hasIsin) {
    if (r.col1) {
      currentCategory = r.col1;
    }
  } else {
    categorizedHoldings.push({
      ...r,
      categoryPath: currentCategory
    });
  }
}

console.log(`Total categorized ISIN holdings: ${categorizedHoldings.length}`);

// Group by categoryPath
const groupCounts = {};
for (const h of categorizedHoldings) {
  if (!groupCounts[h.categoryPath]) {
    groupCounts[h.categoryPath] = { count: 0, mktValSum: 0, pctNavSum: 0, minRow: h.rowIdx, maxRow: h.rowIdx, items: [] };
  }
  const g = groupCounts[h.categoryPath];
  g.count++;
  g.mktValSum += (typeof h.mktVal === 'number' ? h.mktVal : 0);
  g.pctNavSum += (typeof h.pctNav === 'number' ? h.pctNav : 0);
  g.minRow = Math.min(g.minRow, h.rowIdx);
  g.maxRow = Math.max(g.maxRow, h.rowIdx);
  g.items.push(h);
}

for (const [cat, data] of Object.entries(groupCounts)) {
  console.log(`\nCategory: "${cat}"`);
  console.log(`  Rows: ${data.minRow} to ${data.maxRow} (Count: ${data.count})`);
  console.log(`  MktVal Sum: ${data.mktValSum.toFixed(2)} Lakhs`);
  console.log(`  PctNav Sum: ${(data.pctNavSum * 100).toFixed(4)}%`);
}
