const path = require('path');
const xlsx = require('xlsx');

const dir = path.resolve(__dirname, '../data/verified-disclosures');

// PPTSF
const pptsfWb = xlsx.readFile(path.join(dir, 'PPTSF_PPFAS_Monthly_Portfolio_Report_September_30_2026.xlsx'));
const pptsfWs = pptsfWb.Sheets['PPTSF'];
const pptsfRows = xlsx.utils.sheet_to_json(pptsfWs, { header: 1 });
console.log('=== PPTSF Rows 110-160 ===');
pptsfRows.slice(110, 160).forEach((r, idx) => {
  const line = (r || []).join(' | ');
  if (/benchmark|tri|nifty|bse|crisil/i.test(line)) {
    console.log(`PPTSF Row ${110 + idx}: ${line.slice(0, 120)}`);
  }
});

// HDFC Large Cap
const hdfcWb = xlsx.readFile(path.join(dir, 'Monthly_HDFC_Large_Cap_Fund_30_September_2026.xlsx'));
const hSheet = hdfcWb.Sheets[hdfcWb.SheetNames[0]];
const hRows = xlsx.utils.sheet_to_json(hSheet, { header: 1 });
console.log('\n=== HDFC Large Cap Benchmark search ===');
hRows.forEach((r, idx) => {
  const line = (r || []).join(' | ');
  if (/benchmark|tri|nifty 100/i.test(line)) {
    console.log(`HDFC Row ${idx}: ${line.slice(0, 120)}`);
  }
});
