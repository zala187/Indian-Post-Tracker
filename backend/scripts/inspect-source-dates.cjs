const fs = require('fs');
const path = require('path');
const xlsx = require('xlsx');

const dir = path.resolve(__dirname, '../data/verified-disclosures');

const files = [
  '71_tata_all_schemes_2024_09.xlsx',
  '6_sbi_all_schemes_2024_09.xlsx',
  '69_baroda_bnpparibas_2024_09.xls',
  'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls',
  'YO13_Motilal_Nasdaq100_FoF_September_2026.xlsx'
];

for (const file of files) {
  const filePath = path.join(dir, file);
  console.log(`\n======================================================================`);
  console.log(`INSPECTING WORKBOOK DATES: ${file}`);
  console.log(`======================================================================`);

  if (!fs.existsSync(filePath)) {
    console.log(`FILE NOT FOUND: ${filePath}`);
    continue;
  }

  const wb = xlsx.readFile(filePath, { cellDates: true });
  console.log(`Total sheets: ${wb.SheetNames.length}`);
  console.log(`Props:`, wb.Props);

  // Inspect first 3 sheets for dates
  for (let s = 0; s < Math.min(4, wb.SheetNames.length); s++) {
    const sName = wb.SheetNames[s];
    const ws = wb.Sheets[sName];
    const rows = xlsx.utils.sheet_to_json(ws, { header: 1 });
    console.log(`\n--- Sheet: "${sName}" (${rows.length} rows) ---`);
    for (let r = 0; r < Math.min(15, rows.length); r++) {
      const row = rows[r];
      if (row && row.length > 0) {
        const text = row.filter(c => c !== null && c !== undefined).map(c => String(c)).join(' | ');
        // Check if row has date or year mentions (2024, 2025, 2026, September, Sep, 30/)
        if (/202[0-9]|sep|30/i.test(text)) {
          console.log(`  Row ${r}: ${text.slice(0, 150)}`);
        }
      }
    }
  }

  // Look for footnotes or notes rows in sheet 1 or 2
  const targetSheetName = wb.SheetNames[1];
  if (targetSheetName) {
    const ws = wb.Sheets[targetSheetName];
    const rows = xlsx.utils.sheet_to_json(ws, { header: 1 });
    console.log(`\n--- Footnotes / End of Sheet "${targetSheetName}" ---`);
    for (let r = Math.max(0, rows.length - 20); r < rows.length; r++) {
      const row = rows[r];
      if (row && row.length > 0) {
        const text = row.filter(c => c !== null && c !== undefined).map(c => String(c)).join(' | ');
        if (/202[0-9]|sep|as on|as at/i.test(text)) {
          console.log(`  Row ${r}: ${text.slice(0, 150)}`);
        }
      }
    }
  }
}
