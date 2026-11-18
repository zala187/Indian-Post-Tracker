import xlsx from 'xlsx';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const disclosuresDir = path.resolve(__dirname, '../data/verified-disclosures');

const schemes = [
  { code: '122639', name: 'PPFAS Flexi Cap', file: 'PPFCF_PPFAS_Monthly_Portfolio_Report_September_30_2026.xlsx', sheet: 'PPFCF', searchRow: 205 },
  { code: '118668', name: 'Nippon India Growth Mid Cap', file: 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls', sheet: 'GF', searchRow: 146 },
  { code: '118989', name: 'HDFC Mid Cap', file: 'Monthly_HDFC_Mid_Cap_Fund_30_September_2026.xlsx', sheet: 'MIDCAP', searchRow: 161 },
  { code: '119598', name: 'SBI Large Cap', file: 'sbi-large-cap-fund-monthly-portfolio---september-2026.xlsx', sheet: 'SBLUECHIP', searchRow: 207 },
  { code: '119018', name: 'HDFC Large Cap', file: 'Monthly_HDFC_Large_Cap_Fund_30_September_2026.xlsx', sheet: 'HDFCT2', searchRow: 132 },
];

for (const s of schemes) {
  const filePath = path.join(disclosuresDir, s.file);
  console.log(`\n======================================================================`);
  console.log(`FORENSIC INSPECTION OF TURNOVER RATIO: ${s.name} (${s.code})`);
  console.log(`File: ${s.file} | Sheet: ${s.sheet}`);
  
  const wb = xlsx.readFile(filePath, { cellDates: true });
  const ws = wb.Sheets[s.sheet];
  const range = xlsx.utils.decode_range(ws['!ref']);
  
  const startRow = Math.max(0, s.searchRow - 6);
  const endRow = Math.min(range.e.r, s.searchRow + 6);
  
  for (let r = startRow; r <= endRow; r++) {
    const rowValues = [];
    for (let c = 0; c <= Math.min(15, range.e.c); c++) {
      const addr = xlsx.utils.encode_cell({ r, c });
      const cell = ws[addr];
      if (cell && cell.v !== undefined && cell.v !== null && String(cell.v).trim() !== '') {
        rowValues.push(`${addr}: [${typeof cell.v}] ${JSON.stringify(cell.v)}`);
      }
    }
    if (rowValues.length > 0) {
      console.log(`Row ${r + 1}: ${rowValues.join(' | ')}`);
    }
  }
}
