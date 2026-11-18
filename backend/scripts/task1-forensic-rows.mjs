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
  console.log(`DETAILED FORENSIC AUDIT: ${s.name} (${s.code})`);
  const wb = xlsx.readFile(filePath, { cellDates: true });
  const ws = wb.Sheets[s.sheet];
  
  // Convert sheet to row array with cell addresses
  const range = xlsx.utils.decode_range(ws['!ref']);
  
  // 1. First 10 rows
  console.log(`--- Header Rows (1 to 10) ---`);
  for (let r = 0; r < Math.min(10, range.e.r); r++) {
    const rowCells = [];
    for (let c = 0; c <= Math.min(10, range.e.c); c++) {
      const addr = xlsx.utils.encode_cell({ r, c });
      if (ws[addr] && ws[addr].v !== undefined) {
        rowCells.push(`${addr}: ${JSON.stringify(ws[addr].v)}`);
      }
    }
    if (rowCells.length > 0) {
      console.log(`Row ${r + 1}: ${rowCells.join(' | ')}`);
    }
  }
  
  // 2. Grand Total / AUM rows
  console.log(`--- Grand Total / Net Assets Rows ---`);
  for (let r = 0; r <= range.e.r; r++) {
    let hasTotal = false;
    for (let c = 0; c <= range.e.c; c++) {
      const addr = xlsx.utils.encode_cell({ r, c });
      const val = ws[addr]?.v;
      if (val && typeof val === 'string' && /(grand\s*total|net\s*assets)/i.test(val)) {
        hasTotal = true;
        break;
      }
    }
    if (hasTotal) {
      const rowCells = [];
      for (let c = 0; c <= range.e.c; c++) {
        const addr = xlsx.utils.encode_cell({ r, c });
        if (ws[addr] && ws[addr].v !== undefined) {
          rowCells.push(`${addr}: ${JSON.stringify(ws[addr].v)}`);
        }
      }
      console.log(`Row ${r + 1}: ${rowCells.join(' | ')}`);
    }
  }

  // 3. Benchmark rows
  console.log(`--- Benchmark Rows ---`);
  for (let r = 0; r <= range.e.r; r++) {
    let hasBenchmark = false;
    for (let c = 0; c <= range.e.c; c++) {
      const addr = xlsx.utils.encode_cell({ r, c });
      const val = ws[addr]?.v;
      if (val && typeof val === 'string' && /benchmark/i.test(val)) {
        hasBenchmark = true;
        break;
      }
    }
    if (hasBenchmark) {
      const rowCells = [];
      for (let c = 0; c <= range.e.c; c++) {
        const addr = xlsx.utils.encode_cell({ r, c });
        if (ws[addr] && ws[addr].v !== undefined) {
          rowCells.push(`${addr}: ${JSON.stringify(ws[addr].v)}`);
        }
      }
      console.log(`Row ${r + 1}: ${rowCells.join(' | ')}`);
    }
  }

  // 4. Turnover rows
  console.log(`--- Turnover Ratio Rows ---`);
  for (let r = 0; r <= range.e.r; r++) {
    let hasTurnover = false;
    for (let c = 0; c <= range.e.c; c++) {
      const addr = xlsx.utils.encode_cell({ r, c });
      const val = ws[addr]?.v;
      if (val && typeof val === 'string' && /turnover/i.test(val)) {
        hasTurnover = true;
        break;
      }
    }
    if (hasTurnover) {
      const rowCells = [];
      for (let c = 0; c <= range.e.c; c++) {
        const addr = xlsx.utils.encode_cell({ r, c });
        if (ws[addr] && ws[addr].v !== undefined) {
          rowCells.push(`${addr}: ${JSON.stringify(ws[addr].v)}`);
        }
      }
      console.log(`Row ${r + 1}: ${rowCells.join(' | ')}`);
      // Also print next row if applicable
      if (r + 1 <= range.e.r) {
        const nextCells = [];
        for (let c = 0; c <= range.e.c; c++) {
          const addr = xlsx.utils.encode_cell({ r: r + 1, c });
          if (ws[addr] && ws[addr].v !== undefined) {
            nextCells.push(`${addr}: ${JSON.stringify(ws[addr].v)}`);
          }
        }
        if (nextCells.length > 0) {
          console.log(`Row ${r + 2} (adjacent): ${nextCells.join(' | ')}`);
        }
      }
    }
  }
}
