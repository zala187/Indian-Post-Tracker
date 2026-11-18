const fs = require('fs');
const path = require('path');
const xlsx = require('xlsx');

const dir = path.resolve(__dirname, '../data/verified-disclosures');
const files = fs.readdirSync(dir).filter(f => f.endsWith('.xlsx') || f.endsWith('.xls'));

console.log('=== INSPECTING DISCLOSURE WORKBOOKS FOR METADATA (AUM, TER, MANAGER, BENCHMARK) ===\n');

for (const file of files) {
  try {
    const wb = xlsx.readFile(path.join(dir, file));
    console.log(`Workbook: ${file} (Sheets: ${wb.SheetNames.length})`);
    
    // Inspect first sheet or metadata sheet
    for (const sName of wb.SheetNames.slice(0, 3)) {
      const ws = wb.Sheets[sName];
      const rows = xlsx.utils.sheet_to_json(ws, { header: 1 });
      const sample = rows.slice(0, 15).map(r => (r || []).join(' ')).join('\n');
      
      const hasManager = /manager|fund manager/i.test(sample);
      const hasBenchmark = /benchmark|index/i.test(sample);
      const hasTer = /expense|ter|ratio/i.test(sample);
      const hasAum = /aum|net asset|corpus|total/i.test(sample);
      
      console.log(`  - Sheet "${sName}": Rows=${rows.length} | Manager=${hasManager} | Benchmark=${hasBenchmark} | TER=${hasTer} | AUM=${hasAum}`);
    }
    console.log('');
  } catch (err) {
    console.error(`  Error reading ${file}:`, err.message);
  }
}
