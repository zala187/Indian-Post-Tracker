const fs = require('fs');
const path = require('path');

const rows = require('./baf_raw_rows.json');

console.log('Analyzing all rows in sheet BAF...');

// Group rows into sections as defined in the workbook
let currentSection = 'Preamble';
let currentSubSection = '';
const structured = [];

for (const r of rows) {
  const col1 = String(r.col1 || '').trim();
  const isin = String(r.col2_isin || '').trim();
  const mktVal = r.col6_mktVal;
  const pctNav = r.col7_pctNav;

  // Detect section headers and subheaders
  // In ICICI workbooks, section headers have empty ISIN or specific layout
  structured.push({
    ...r,
    currentSection,
    currentSubSection
  });
}

// Let's inspect all rows where isin is present vs isin is absent
const rowsWithIsin = rows.filter(r => r.col2_isin && String(r.col2_isin).trim().length > 3);
const rowsWithoutIsin = rows.filter(r => !r.col2_isin || String(r.col2_isin).trim().length <= 3);

console.log(`Rows with ISIN: ${rowsWithIsin.length}`);
console.log(`Rows without ISIN: ${rowsWithoutIsin.length}`);

// Print all rows with ISIN that were NOT in the 200 count
console.log('\n--- ALL ROWS WITH ISIN ---');
rowsWithIsin.forEach((r, idx) => {
  console.log(`[${idx+1}] Row ${r.rowIdx}: ISIN=${r.col2_isin} | Name="${r.col1}" | Ind="${r.col4_industry}" | Val=${r.col6_mktVal} | W=${r.col7_pctNav}`);
});
