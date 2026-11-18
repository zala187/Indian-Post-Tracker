const fs = require('fs');
const path = require('path');
const xlsx = require(path.resolve(__dirname, '../backend/node_modules/xlsx'));

const filePath = path.resolve(__dirname, '../ICICI Prudential Balanced Advantage Fund.xlsx');
const wb = xlsx.readFile(filePath);

console.log('Sheet names:', wb.SheetNames);

const wsBaf = wb.Sheets['BAF'];
const wsDeriv = wb.Sheets['Derivative'];

const bafRows = xlsx.utils.sheet_to_json(wsBaf, { header: 1 });
const derivRows = xlsx.utils.sheet_to_json(wsDeriv, { header: 1 });

console.log('BAF rows count:', bafRows.length);
console.log('Derivative rows count:', derivRows.length);

// Analyze all rows in BAF
const headers = [];
const holdings = [];
const summaryRows = [];
const otherRows = [];

for (let i = 0; i < bafRows.length; i++) {
  const r = bafRows[i] || [];
  const col1 = r[1] != null ? String(r[1]).trim() : '';
  const isin = r[2] != null ? String(r[2]).trim() : '';
  const coupon = r[3] != null ? String(r[3]).trim() : '';
  const industry = r[4] != null ? String(r[4]).trim() : '';
  const qty = r[5];
  const mktVal = r[6];
  const pctNav = r[7];
  const yieldInst = r[8];
  const ytc = r[9];

  const rowObj = {
    rowIdx: i,
    col1,
    isin,
    coupon,
    industry,
    qty,
    mktVal,
    pctNav,
    yieldInst,
    ytc
  };

  // Valid ISIN is typically 12 alphanumeric characters starting with IN
  if (/^[A-Z]{2}[A-Z0-9]{9}[0-9]$/.test(isin)) {
    holdings.push(rowObj);
  } else if (isin === 'ISIN') {
    headers.push(rowObj);
  } else if (col1.toLowerCase().includes('total') || col1.toLowerCase().includes('net assets')) {
    summaryRows.push(rowObj);
  } else {
    otherRows.push(rowObj);
  }
}

console.log(`\nClassification Summary:`);
console.log(`- Valid 12-char ISIN Holdings: ${holdings.length}`);
console.log(`- Header rows: ${headers.length}`);
console.log(`- Summary / Total rows: ${summaryRows.length}`);
console.log(`- Other rows (section titles, notes, cash, etc.): ${otherRows.length}`);

// Print summary rows
console.log(`\nSummary rows:`);
summaryRows.forEach(s => {
  console.log(`Row ${s.rowIdx}: "${s.col1}" | mktVal=${s.mktVal} | pctNav=${s.pctNav}`);
});

// Print other rows that have numbers in mktVal or pctNav
console.log(`\nOther rows with financial values (mktVal or pctNav):`);
otherRows.filter(o => o.mktVal != null || o.pctNav != null).forEach(o => {
  console.log(`Row ${o.rowIdx}: "${o.col1}" | isin="${o.isin}" | ind="${o.industry}" | mktVal=${o.mktVal} | pctNav=${o.pctNav}`);
});
