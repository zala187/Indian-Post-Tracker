const xlsx = require('../backend/node_modules/xlsx');
const path = require('path');
const fs = require('fs');

const filePath = path.resolve(__dirname, 'ICICI Prudential Balanced Advantage Fund.xlsx');
const wb = xlsx.readFile(filePath);
const ws = wb.Sheets['BAF'];
const rows = xlsx.utils.sheet_to_json(ws, { header: 1 });

// Let's inspect every row in sheet BAF from row 4 to row 267 (where Total Net Assets is)
const allSheetRows = [];
for (let i = 4; i <= 267; i++) {
  const r = rows[i];
  if (!r || r.length === 0) continue;
  allSheetRows.push({
    rowIdx: i,
    col1_name: r[1],
    col2_isin: r[2],
    col3_coupon: r[3],
    col4_industry: r[4],
    col5_qty: r[5],
    col6_mktVal: r[6],
    col7_pctNav: r[7]
  });
}

// Find all rows with valid 12-char ISIN
const validIsinRegex = /^[A-Z]{2}[A-Z0-9]{9}\d$/;
const validSecurities = allSheetRows.filter(r => r.col2_isin && validIsinRegex.test(String(r.col2_isin).trim()));

console.log(`Total valid 12-character ISIN securities between row 4 and row 267: ${validSecurities.length}`);

// Let's check the categories of these valid securities
const categories = {
  equity: [],
  reit: [],
  invit: [],
  gsec: [],
  sdl: [],
  corpBond: [],
  cd: [],
  tbill: [],
  otherDebt: [],
  unclassified: []
};

for (const sec of validSecurities) {
  const isin = String(sec.col2_isin).trim();
  const name = String(sec.col1_name || '').trim();
  const ind = String(sec.col4_industry || '').trim();
  const row = sec.rowIdx;

  if (ind.includes('Real Estate Investment Trust')) {
    categories.reit.push(sec);
  } else if (ind.includes('Infrastructure Investment Trust')) {
    categories.invit.push(sec);
  } else if (row >= 12 && row <= 110) {
    categories.equity.push(sec);
  } else if (isin.startsWith('IN00') && !name.includes('Treasury')) {
    categories.gsec.push(sec);
  } else if (isin.startsWith('IN') && (isin.startsWith('IN1') || isin.startsWith('IN2') || isin.startsWith('IN3')) && isin.length === 12 && /^[A-Z]{2}\d{10}$/.test(isin)) {
    // SDLs have format IN<StateCode><Year><Number>, e.g. IN3320250092
    categories.sdl.push(sec);
  } else if (name.includes('Treasury Bill')) {
    categories.tbill.push(sec);
  } else if (ind.includes('A1+') && (name.includes('Bank') || name.includes('SIDBI') || name.includes('Certificate'))) {
    categories.cd.push(sec);
  } else if (row >= 155 && row <= 225) {
    categories.corpBond.push(sec);
  } else {
    categories.unclassified.push(sec);
  }
}

console.log('\n--- Categorization of All Valid 12-char ISIN Securities ---');
console.log(`1. Listed Equities: ${categories.equity.length}`);
console.log(`2. REITs: ${categories.reit.length}`);
console.log(`3. InvITs: ${categories.invit.length}`);
console.log(`4. Central G-Secs: ${categories.gsec.length}`);
console.log(`5. State Development Loans (SDLs): ${categories.sdl.length}`);
console.log(`6. Corporate Bonds / NCDs / Securitized Debt: ${categories.corpBond.length}`);
console.log(`7. Certificate of Deposits (CDs): ${categories.cd.length}`);
console.log(`8. Treasury Bills (T-Bills): ${categories.tbill.length}`);
console.log(`9. Unclassified: ${categories.unclassified.length}`);

if (categories.unclassified.length > 0) {
  console.log('\nUnclassified rows:');
  categories.unclassified.forEach(u => console.log(`Row ${u.rowIdx}: ISIN=${u.col2_isin} | Name="${u.col1_name}" | Ind="${u.col4_industry}" | Val=${u.col6_mktVal}`));
}

const sumCategorized = categories.equity.length + categories.reit.length + categories.invit.length +
  categories.gsec.length + categories.sdl.length + categories.corpBond.length +
  categories.cd.length + categories.tbill.length + categories.unclassified.length;

console.log(`\nTotal Categorized: ${sumCategorized} (should be ${validSecurities.length})`);
