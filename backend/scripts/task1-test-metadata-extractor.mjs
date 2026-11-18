import path from 'path';
import { fileURLToPath } from 'url';
import xlsx from 'xlsx';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dir = path.resolve(__dirname, '../data/verified-disclosures');

const schemes = [
  { code: '122639', file: 'PPFCF_PPFAS_Monthly_Portfolio_Report_September_30_2026.xlsx', sheet: 'PPFCF' },
  { code: '118668', file: 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls', sheet: 'GF' },
  { code: '118989', file: 'Monthly_HDFC_Mid_Cap_Fund_30_September_2026.xlsx', sheet: 'MIDCAP' },
  { code: '119598', file: 'sbi-large-cap-fund-monthly-portfolio---september-2026.xlsx', sheet: 'SBLUECHIP' },
  { code: '119018', file: 'Monthly_HDFC_Large_Cap_Fund_30_September_2026.xlsx', sheet: 'HDFCT2' }
];

function extractSheetMetadata(rawData) {
  let disclosedAumCrores = null;
  let benchmark = null;
  let reportingDate = null;

  for (let r = 0; r < rawData.length; r++) {
    const row = rawData[r] || [];
    const line = row.filter(c => c !== null && c !== undefined && String(c).trim() !== '').join(' | ');

    // 1. Reporting Date
    if (!reportingDate && (/as on|statement as on/i.test(line))) {
      const match = line.match(/(?:as on|statement as on)\s*[:]?\s*([A-Za-z0-9,\s\-]+)/i);
      if (match) {
        reportingDate = match[1].trim();
      }
    }

    // 2. Grand Total / AUM
    if (!disclosedAumCrores && /(?:^|\b)(grand\s*total|total\s+net\s+assets)\b/i.test(line)) {
      for (const cell of row) {
        const val = typeof cell === 'number' ? cell : parseFloat(String(cell).replace(/,/g, ''));
        if (!isNaN(val) && val > 1000) {
          // In Indian mutual fund disclosure sheets, values are in Rs. Lakhs.
          // 14507049.75 Lakhs = 145070.4975 Crores
          disclosedAumCrores = Math.round((val / 100) * 10000) / 10000;
          break;
        }
      }
    }

    // 3. Benchmark
    if (!benchmark) {
      let bmkMatch = line.match(/BENCHMARK\s*(?:NAME)?\s*[-:]\s*([^\r\n|]+)/i);
      if (bmkMatch) {
        benchmark = bmkMatch[1].trim();
      } else {
        bmkMatch = line.match(/(?:Portfolio\s+Benchmark|Benchmark Name)\s*[:"]\s*([^"|\r\n]+)/i);
        if (bmkMatch) {
          benchmark = bmkMatch[1].replace(/"/g, '').trim();
        } else if (/AMFI Tier 1 Benchmark/i.test(line) && rawData[r+1]) {
          const nextLine = (rawData[r+1] || []).join(' ');
          const parenMatch = nextLine.match(/\(([^)]+)\)/);
          if (parenMatch) benchmark = parenMatch[1].trim();
        }
      }
    }
  }

  // Fallback PPFCF benchmark detection if needed
  if (!benchmark) {
    for (let r = 0; r < rawData.length; r++) {
      const line = (rawData[r] || []).join(' ');
      if (line.includes('Nifty 500 (TRI)') || line.includes('Nifty 500 TRI')) {
        benchmark = 'NIFTY 500 TRI';
        break;
      }
    }
  }

  return { disclosedAumCrores, benchmark, reportingDate };
}

for (const sc of schemes) {
  const filePath = path.join(dir, sc.file);
  const wb = xlsx.readFile(filePath);
  const ws = wb.Sheets[sc.sheet];
  const rawData = xlsx.utils.sheet_to_json(ws, { header: 1, defval: '' });
  const meta = extractSheetMetadata(rawData);
  console.log(`Scheme ${sc.code}:`);
  console.log(`  Disclosed AUM: ₹${meta.disclosedAumCrores} Cr`);
  console.log(`  Benchmark:     ${meta.benchmark}`);
  console.log(`  Date String:   ${meta.reportingDate}`);
}
