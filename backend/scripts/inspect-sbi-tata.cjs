const path = require('path');
const xlsx = require('xlsx');

const dir = path.join(__dirname, '../data/verified-disclosures');

function inspectWorkbook(filename) {
  console.log(`\n================== Inspecting ${filename} ==================`);
  const wb = xlsx.readFile(path.join(dir, filename));
  console.log(`Total sheets: ${wb.SheetNames.length}`);
  
  // Inspect Index sheet if present
  if (wb.SheetNames.includes('Index')) {
    const ws = wb.Sheets['Index'];
    const rows = xlsx.utils.sheet_to_json(ws, { header: 1 }).slice(0, 20);
    console.log(`--- Index sheet sample (first 10 rows): ---`);
    for (let i = 0; i < Math.min(10, rows.length); i++) {
      console.log(`Row ${i}:`, rows[i].filter(x => x !== null && x !== undefined && String(x).trim() !== '').slice(0, 8));
    }
  }

  // Inspect first non-index sheet
  const schemeSheetName = wb.SheetNames.find(s => s !== 'Index' && !s.toLowerCase().includes('risk') && !s.toLowerCase().includes('dividend')) || wb.SheetNames[0];
  console.log(`\n--- Inspecting scheme sheet: ${schemeSheetName} ---`);
  const wsScheme = wb.Sheets[schemeSheetName];
  const schemeRows = xlsx.utils.sheet_to_json(wsScheme, { header: 1 }).slice(0, 30);
  for (let i = 0; i < Math.min(20, schemeRows.length); i++) {
    const r = schemeRows[i].filter(x => x !== null && x !== undefined && String(x).trim() !== '');
    if (r.length > 0) {
      console.log(`Row ${i}:`, r.slice(0, 6));
    }
  }
}

inspectWorkbook('6_sbi_all_schemes_2024_09.xlsx');
inspectWorkbook('71_tata_all_schemes_2024_09.xlsx');
