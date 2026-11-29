const xlsx = require('xlsx');
const path = require('path');
const fs = require('fs');

const dir = path.join(__dirname, '../data/verified-disclosures');

const files = [
  'YO13_Motilal_Nasdaq100_FoF_September_2026.xlsx',
  '49_zerodha_gold_2026_10.xlsx',
  '49_zerodha_largemid250_2026_10.xlsx',
  '49_zerodha_elss_2026_10.xlsx',
  '49_zerodha_silver_2026_10.xlsx',
  '49_zerodha_bse500_2026_10.xlsx',
  '62_capitalmind_cmflexi_2024_09.xlsx',
  'Monthly_HDFC_Large_Cap_Fund_30_September_2026.xlsx',
  'Monthly_HDFC_Mid_Cap_Fund_30_September_2026.xlsx',
  '12_dsp_statutory_debt_2026_10.xlsx'
];

for (const f of files) {
  const p = path.join(dir, f);
  if (!fs.existsSync(p)) {
    console.log('Missing:', f);
    continue;
  }
  const wb = xlsx.readFile(p);
  console.log(`\n=== File: ${f} ===`);
  console.log('Sheets:', wb.SheetNames.slice(0, 5));
  const ws = wb.Sheets[wb.SheetNames[0]];
  for (let r = 1; r <= 8; r++) {
    const row = [];
    for (let c = 0; c < 8; c++) {
      const cell = ws[xlsx.utils.encode_cell({r: r-1, c})];
      if (cell && cell.v !== undefined && cell.v !== '') row.push(cell.v);
    }
    if (row.length > 0) console.log(`  Row ${r}:`, row.slice(0, 4).join(' | '));
  }
}
