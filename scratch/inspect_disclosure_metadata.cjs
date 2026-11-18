const xlsx = require('../backend/node_modules/xlsx');
const path = require('path');
const fs = require('fs');

const dir = path.resolve('backend/data/verified-disclosures');

function checkFile(filename, sheetLimit = 1) {
  const filePath = path.join(dir, filename);
  if (!fs.existsSync(filePath)) {
    console.log(`File not found: ${filename}`);
    return;
  }
  const wb = xlsx.readFile(filePath);
  console.log(`\n=================== ${filename} ===================`);
  console.log(`Sheets (${wb.SheetNames.length}): ${wb.SheetNames.slice(0, 10).join(', ')}`);

  for (let i = 0; i < Math.min(wb.SheetNames.length, sheetLimit); i++) {
    const sName = wb.SheetNames[i];
    const ws = wb.Sheets[sName];
    const rows = xlsx.utils.sheet_to_json(ws, { header: 1, defval: '' });
    console.log(`--- Sheet: ${sName} (rows: ${rows.length}) ---`);
    // Print first 15 rows and last 10 rows
    console.log('Top rows:');
    for (let r = 0; r < Math.min(rows.length, 12); r++) {
      const line = (rows[r] || []).filter(c => c !== '').map(String).join(' | ');
      if (line) console.log(`  [R${r}] ${line.slice(0, 140)}`);
    }
    console.log('Search for benchmark, manager, load, expense, ter in sheet:');
    for (let r = 0; r < rows.length; r++) {
      const line = (rows[r] || []).map(String).join(' ');
      if (/benchmark|fund manager|exit load|expense ratio|total expense|ter/i.test(line)) {
        console.log(`  [Found at R${r}] ${line.replace(/\s+/g, ' ').slice(0, 140)}`);
      }
    }
  }
}

// Check representative files
checkFile('21_quantum_all_schemes_2026_10.xlsx', 2);
checkFile('44_samco_flexicap_2026_10.xlsx', 1);
checkFile('47_helios_flexicap_2026_10.xlsx', 1);
checkFile('49_zerodha_nifty50_2026_10.xlsx', 1);
checkFile('12_dsp_statutory_debt_2026_10.xlsx', 2);
checkFile('71_tata_all_schemes_2024_09.xlsx', 1);
