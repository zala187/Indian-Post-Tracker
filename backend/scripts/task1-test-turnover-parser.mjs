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

function extractTurnover(sheet) {
  const rawData = xlsx.utils.sheet_to_json(sheet, { header: 1, defval: '' });
  
  for (let r = 0; r < rawData.length; r++) {
    const row = rawData[r] || [];
    const line = row.filter(c => c !== null && c !== undefined && String(c).trim() !== '').join(' | ');
    
    // Look for Portfolio Turnover Ratio
    if (/portfolio\s+turnover\s+ratio/i.test(line)) {
      // Check if there is an explicit percentage (e.g. "2.87%" or "15.73%")
      const pctMatch = line.match(/portfolio\s+turnover\s+ratio\s*:\s*([\d.]+)\s*%/i);
      if (pctMatch) {
        return {
          type: 'EXPLICIT_PERCENTAGE',
          value: parseFloat(pctMatch[1]),
          raw: line,
          row: r + 1,
        };
      }
      
      // Check if it has "times" (e.g. Nippon "0.14 times")
      const timesMatch = line.match(/portfolio\s+turnover\s+ratio\s+is\s+([\d.]+)\s+times/i);
      if (timesMatch) {
        return {
          type: 'TIMES_UNIT_INCOMPATIBLE',
          value: parseFloat(timesMatch[1]),
          raw: line,
          row: r + 1,
        };
      }
      
      // Check if it has multiple definitions (e.g. PPFAS Including / Excluding Arbitrage)
      if (/arbitrage/i.test(line)) {
        return {
          type: 'DUAL_ARBITRAGE_AMBIGUOUS',
          raw: line,
          row: r + 1,
        };
      }
      
      // Check SBI decimal ratio in adjacent cell
      for (const cell of row) {
        if (typeof cell === 'number' && cell > 0 && cell < 1) {
          return {
            type: 'DECIMAL_RATIO_UNSCALED',
            value: cell,
            raw: line,
            row: r + 1,
          };
        }
      }
    }
  }
  return { type: 'NOT_FOUND' };
}

for (const s of schemes) {
  const filePath = path.join(disclosuresDir, s.file);
  const wb = xlsx.readFile(filePath);
  const ws = wb.Sheets[s.sheet];
  const res = extractTurnover(ws);
  console.log(`Scheme ${s.code} (${s.name}):`);
  console.log(`  Result:`, res);
}
