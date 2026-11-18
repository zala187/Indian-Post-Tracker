const fs = require('fs');
const path = require('path');
const xlsx = require('../node_modules/xlsx');

const baseDataDir = path.resolve(__dirname, '../data/verified-disclosures');

// Let's check the official workbooks for 118668, 119018, 119598
const files = [
  { code: '118668', file: 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls', sheet: 'GF' },
  { code: '119018', file: 'HDFC_Large_Cap_Fund_September_2026.xlsx', sheet: 'HDFC Large Cap Fund' },
  { code: '119598', file: 'SBI_Large_Cap_Fund_September_2026.xlsx', sheet: 'SBI Large Cap Fund' }
];

for (const item of files) {
  const p = path.join(baseDataDir, item.file);
  if (!fs.existsSync(p)) {
    console.log(`File not found: ${p}`);
    continue;
  }
  const wb = xlsx.readFile(p);
  const sheet = wb.Sheets[item.sheet] || wb.Sheets[wb.SheetNames[0]];
  const rows = xlsx.utils.sheet_to_json(sheet, { header: 1 });
  console.log(`\n=== Scheme ${item.code} (${item.file} / ${sheet ? item.sheet : 'N/A'}) ===`);
  // search for Grand Total
  for (let r = 0; r < rows.length; r++) {
    const row = rows[r];
    const str = JSON.stringify(row || []);
    if (/Grand Total|Total Net Assets|TOTAL/i.test(str)) {
      console.log(`Row ${r}:`, str);
    }
  }
}
