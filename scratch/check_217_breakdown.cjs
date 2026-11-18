const fs = require('fs');
const rows = require('./baf_raw_rows.json');

const matched = [];
for (let i = 0; i < rows.length; i++) {
  const r = rows[i];
  const isin = String(r.col2_isin || '').trim();
  if (isin && isin.length > 5) {
    matched.push({
      rowIdx: r.rowIdx,
      isin,
      name: r.col1,
      industry: r.col4_industry,
      qty: r.col5_qty,
      mktVal: r.col6_mktVal,
      pctNav: r.col7_pctNav
    });
  }
}

console.log(`Total matched with isin.length > 5: ${matched.length}`);

// Group them by valid ISIN format vs non-ISIN strings
const validIsinRegex = /^[A-Z]{2}[A-Z0-9]{9}\d$/;
const validIsins = matched.filter(m => validIsinRegex.test(m.isin));
const invalidIsinStrings = matched.filter(m => !validIsinRegex.test(m.isin));

console.log(`Valid 12-char ISINs: ${validIsins.length}`);
console.log(`Invalid ISIN strings (notes/NAV/headers): ${invalidIsinStrings.length}`);

console.log('\n--- The Non-ISIN rows that were falsely captured ---');
invalidIsinStrings.forEach((m, idx) => {
  console.log(`[${idx+1}] Row ${m.rowIdx}: col2="${m.isin}" | col1="${m.name}" | mktVal=${m.mktVal} | pctNav=${m.pctNav}`);
});
