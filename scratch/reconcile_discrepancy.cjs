const fs = require('fs');
const path = require('path');
const xlsx = require(path.resolve(__dirname, '../backend/node_modules/xlsx'));

const filePath = path.resolve(__dirname, '../ICICI Prudential Balanced Advantage Fund.xlsx');
const wb = xlsx.readFile(filePath);
const wsBaf = wb.Sheets['BAF'];
const wsDeriv = wb.Sheets['Derivative'];

const bafRows = xlsx.utils.sheet_to_json(wsBaf, { header: 1 });
const derivRows = xlsx.utils.sheet_to_json(wsDeriv, { header: 1 });

// 1. Identify all 217 claimed instruments from Task 24C-1
// In Task 24C-1 parse_baf_sections.cjs:
// Filter: rowIdx >= 4, col1 doesn't have total/nav/net assets, isin.length > 5
const claimed217 = [];
for (let i = 4; i < bafRows.length; i++) {
  const r = bafRows[i] || [];
  const col1 = r[1] != null ? String(r[1]).trim() : '';
  const isin = r[2] != null ? String(r[2]).trim() : '';
  if (col1.toLowerCase().includes('total') || col1.toLowerCase().includes('nav') || col1.toLowerCase().includes('net assets')) continue;
  if (isin && isin.length > 5) {
    claimed217.push({
      claimedIndex: claimed217.length + 1,
      worksheet: 'BAF',
      rowNumber: i + 1, // 1-based Excel row number
      rowIdx: i,        // 0-based array index
      instrumentName: col1,
      isin: isin,
      industryOrRating: r[4] != null ? String(r[4]).trim() : '',
      quantity: r[5],
      marketValueLakhs: r[6],
      weightPct: typeof r[7] === 'number' ? r[7] * 100 : (r[7] ? parseFloat(r[7]) * 100 : null)
    });
  }
}

console.log(`Claimed 217 count: ${claimed217.length}`);

// Separate the 213 genuine ISIN instruments from the 4 explanatory/footnote rows
const genuine213 = claimed217.filter(c => /^[A-Z]{2}[A-Z0-9]{9}[0-9]$/.test(c.isin));
const explanatory4 = claimed217.filter(c => !/^[A-Z]{2}[A-Z0-9]{9}[0-9]$/.test(c.isin));

console.log(`Genuine ISIN instruments: ${genuine213.length}`);
console.log(`Explanatory footnote rows captured by crude filter: ${explanatory4.length}`);

// Classify all 213 genuine instruments into exact statutory asset categories
const classified = genuine213.map(item => {
  let category = 'Unknown';
  let subCategory = '';
  const r = item.rowNumber;

  if (r >= 7 && r <= 10) { // Excel rows 7 to 10 (idx 6 to 9)
    category = 'REITs';
    subCategory = 'Units of Real Estate Investment Trust';
  } else if (r >= 13 && r <= 114) { // Excel rows 13 to 114 (idx 12 to 113)
    category = 'Equity';
    subCategory = 'Listed Equity Shares';
  } else if (r === 117) { // Excel row 117 (idx 116)
    category = 'Equity';
    subCategory = 'Compulsory Convertible Debenture (CCD)';
  } else if (r >= 126 && r <= 165) { // Excel rows 126 to 165 (idx 125 to 164)
    category = 'Sovereign Debt';
    if (item.instrumentName.toLowerCase().includes('government securities')) {
      subCategory = 'Central Government Securities (G-Sec)';
    } else {
      subCategory = 'State Development Loans (SDL)';
    }
  } else if (r >= 168 && r <= 213) { // Excel rows 168 to 213 (idx 167 to 212)
    category = 'Corporate Debt';
    subCategory = 'Non-Convertible Debentures / Bonds';
  } else if (r >= 220 && r <= 223) { // Excel rows 220 to 223 (idx 219 to 222)
    category = 'Corporate Debt';
    subCategory = 'Securitized Debt Instruments (PTCs)';
  } else if (r >= 234 && r <= 236) { // Excel rows 234 to 236 (idx 233 to 235)
    category = 'Money Market';
    subCategory = 'Certificate of Deposits (CD)';
  } else if (r >= 241 && r <= 250) { // Excel rows 241 to 250 (idx 240 to 249)
    category = 'Money Market';
    subCategory = 'Treasury Bills (T-Bill)';
  } else if (r >= 255 && r <= 257) { // Excel rows 255 to 257 (idx 254 to 256)
    category = 'InvITs';
    subCategory = 'Units of Infrastructure Investment Trusts';
  }

  return {
    ...item,
    category,
    subCategory
  };
});

// Category count summary
const categorySummary = {};
for (const c of classified) {
  if (!categorySummary[c.category]) {
    categorySummary[c.category] = { count: 0, mktValLakhs: 0, weightPct: 0, subCategories: {} };
  }
  categorySummary[c.category].count++;
  categorySummary[c.category].mktValLakhs += (typeof c.marketValueLakhs === 'number' ? c.marketValueLakhs : 0);
  categorySummary[c.category].weightPct += (typeof c.weightPct === 'number' ? c.weightPct : 0);

  if (!categorySummary[c.category].subCategories[c.subCategory]) {
    categorySummary[c.category].subCategories[c.subCategory] = { count: 0, mktValLakhs: 0, weightPct: 0 };
  }
  categorySummary[c.category].subCategories[c.subCategory].count++;
  categorySummary[c.category].subCategories[c.subCategory].mktValLakhs += (typeof c.marketValueLakhs === 'number' ? c.marketValueLakhs : 0);
  categorySummary[c.category].subCategories[c.subCategory].weightPct += (typeof c.weightPct === 'number' ? c.weightPct : 0);
}

console.log('\n--- Category Summary of 213 Genuine Instruments ---');
console.log(JSON.stringify(categorySummary, null, 2));

// Cash / Current Assets (4 non-ISIN entries)
const cashEntries = [
  {
    worksheet: 'BAF',
    rowNumber: 252, // Excel row 252 (idx 251)
    name: 'Reverse Repo',
    category: 'Cash & Cash Equivalents',
    mktValLakhs: bafRows[251][6],
    weightPct: bafRows[251][7] * 100
  },
  {
    worksheet: 'BAF',
    rowNumber: 262, // Excel row 262 (idx 261)
    name: 'TREPS',
    category: 'Cash & Cash Equivalents',
    mktValLakhs: bafRows[261][6],
    weightPct: bafRows[261][7] * 100
  },
  {
    worksheet: 'BAF',
    rowNumber: 265, // Excel row 265 (idx 264)
    name: 'Cash Margin - Derivatives',
    category: 'Cash & Cash Equivalents',
    mktValLakhs: bafRows[264][6],
    weightPct: bafRows[264][7] * 100
  },
  {
    worksheet: 'BAF',
    rowNumber: 267, // Excel row 267 (idx 266)
    name: 'Net Current Assets',
    category: 'Net Current Assets',
    mktValLakhs: bafRows[266][6],
    weightPct: bafRows[266][7] * 100
  }
];

console.log('\n--- Cash & Net Current Asset Entries ---');
console.log(JSON.stringify(cashEntries, null, 2));

// Identify the 17 missing or unclassified records in the Task 24C-1 summary:
// In Task 24C-1, the table listed:
// Listed Equities: Rows 12-110 (97 scrips)
// Central G-Secs & SDLs: Rows 125-150 (34 issues)
// Corporate Bonds / NCDs: Rows 160-225 (45 issues)
// Total ISINs accounted for in table = 97 + 4 (REITs) + 3 (InvITs) + 34 (Sovereign) + 45 (Bonds) + 3 (CDs) + 10 (TBills) = 196 ISINs.
// Actual genuine ISINs = 213.
// 213 - 196 = 17 missing ISINs.

// Let's identify the EXACT missing records:
// 1. Missing Equities:
// The table stopped at Row 110 (0-indexed 109, which is Excel Row 110).
// In the workbook, listed equities continue through idx 113 (Excel Row 114):
// Rows 111, 112, 113 (idx 110, 111, 112) + CCD in Row 116 (idx 115, Excel row 117).
// Wait, let's compare the 97 equities assumed in Task 24C-1 vs all 103 equities!
const allEquities = classified.filter(c => c.category === 'Equity');
console.log(`Total Equities in workbook: ${allEquities.length}`);

// Let's inspect rows 105 to 117
console.log('\nEquities around rows 105-117:');
allEquities.slice(90).forEach((eq, idx) => {
  console.log(`[${91 + idx}] Excel Row ${eq.rowNumber}: ISIN=${eq.isin} | Name="${eq.instrumentName}" | MktVal=${eq.marketValueLakhs} | W=${eq.weightPct}%`);
});

// Let's inspect Sovereign debt:
const allSovereign = classified.filter(c => c.category === 'Sovereign Debt');
console.log(`\nTotal Sovereign Debt in workbook: ${allSovereign.length}`);
console.log('Sovereign debt around rows 150-165:');
allSovereign.slice(30).forEach((sov, idx) => {
  console.log(`[${31 + idx}] Excel Row ${sov.rowNumber}: ISIN=${sov.isin} | Name="${sov.instrumentName}" | MktVal=${sov.marketValueLakhs} | W=${sov.weightPct}%`);
});

// Let's inspect Corporate Debt:
const allCorpDebt = classified.filter(c => c.category === 'Corporate Debt');
console.log(`\nTotal Corporate Debt in workbook: ${allCorpDebt.length}`);
console.log('Corporate Debt items beyond 45:');
allCorpDebt.slice(40).forEach((cd, idx) => {
  console.log(`[${41 + idx}] Excel Row ${cd.rowNumber}: ISIN=${cd.isin} | Name="${cd.instrumentName}" | Sub="${cd.subCategory}" | MktVal=${cd.marketValueLakhs} | W=${cd.weightPct}%`);
});
