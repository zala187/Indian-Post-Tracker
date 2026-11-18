import xlsx from 'xlsx';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const disclosuresDir = path.resolve(__dirname, '../data/verified-disclosures');

const schemes = [
  { code: '122639', name: 'PPFAS Flexi Cap', file: 'PPFCF_PPFAS_Monthly_Portfolio_Report_September_30_2026.xlsx', sheet: 'PPFCF' },
  { code: '118668', name: 'Nippon India Growth Mid Cap', file: 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls', sheet: 'GF' },
  { code: '118989', name: 'HDFC Mid Cap', file: 'Monthly_HDFC_Mid_Cap_Fund_30_September_2026.xlsx', sheet: 'MIDCAP' },
  { code: '119598', name: 'SBI Large Cap', file: 'sbi-large-cap-fund-monthly-portfolio---september-2026.xlsx', sheet: 'SBLUECHIP' },
  { code: '119018', name: 'HDFC Large Cap', file: 'Monthly_HDFC_Large_Cap_Fund_30_September_2026.xlsx', sheet: 'HDFCT2' },
];

for (const s of schemes) {
  const filePath = path.join(disclosuresDir, s.file);
  console.log(`\n======================================================================`);
  console.log(`INSPECTING WORKBOOK: ${s.name} (${s.code})`);
  console.log(`File: ${s.file}`);
  console.log(`Sheet: ${s.sheet}`);
  
  const wb = xlsx.readFile(filePath, { cellDates: true });
  console.log(`All sheets:`, wb.SheetNames);
  
  const ws = wb.Sheets[s.sheet];
  if (!ws) {
    console.error(`Sheet ${s.sheet} NOT FOUND!`);
    continue;
  }
  
  const range = xlsx.utils.decode_range(ws['!ref']);
  console.log(`Sheet range: ${ws['!ref']} (${range.e.r + 1} rows, ${range.e.c + 1} cols)`);
  
  // Search for keywords in all cells
  const keywords = ['date', 'september', '30-sep', '30/09', 'total', 'net assets', 'grand total', 'benchmark', 'ter', 'expense', 'manager', 'exit load', 'turnover'];
  
  const matches = {};
  keywords.forEach(k => matches[k] = []);
  
  for (let r = range.s.r; r <= range.e.r; r++) {
    for (let c = range.s.c; c <= range.e.c; c++) {
      const cellAddress = xlsx.utils.encode_cell({ r, c });
      const cell = ws[cellAddress];
      if (!cell || cell.v === undefined || cell.v === null) continue;
      const strVal = String(cell.v).trim();
      if (!strVal) continue;
      
      const lower = strVal.toLowerCase();
      keywords.forEach(k => {
        if (lower.includes(k)) {
          matches[k].push({ cell: cellAddress, row: r + 1, col: c + 1, val: strVal.length > 80 ? strVal.slice(0, 80) + '...' : strVal });
        }
      });
    }
  }
  
  console.log(`--- Keyword Matches ---`);
  for (const [k, list] of Object.entries(matches)) {
    if (list.length > 0) {
      console.log(`  Keyword '${k}': ${list.length} matches`);
      list.slice(0, 3).forEach(m => console.log(`    [${m.cell}] (Row ${m.row}): ${m.val}`));
    } else {
      console.log(`  Keyword '${k}': 0 matches`);
    }
  }
}
