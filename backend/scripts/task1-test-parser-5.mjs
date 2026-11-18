import path from 'path';
import { fileURLToPath } from 'url';
import { parseDisclosureWorkbook } from '../src/scraper/excelParser.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dir = path.resolve(__dirname, '../data/verified-disclosures');

const schemes = [
  { code: '122639', file: 'PPFCF_PPFAS_Monthly_Portfolio_Report_September_30_2026.xlsx', sheet: 'PPFCF' },
  { code: '118668', file: 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls', sheet: 'GF' },
  { code: '118989', file: 'Monthly_HDFC_Mid_Cap_Fund_30_September_2026.xlsx', sheet: 'MIDCAP' },
  { code: '119598', file: 'sbi-large-cap-fund-monthly-portfolio---september-2026.xlsx', sheet: 'SBLUECHIP' },
  { code: '119018', file: 'Monthly_HDFC_Large_Cap_Fund_30_September_2026.xlsx', sheet: 'HDFCT2' }
];

for (const sc of schemes) {
  const filePath = path.join(dir, sc.file);
  try {
    const res = parseDisclosureWorkbook(filePath, {
      sheetName: sc.sheet,
      defaultPortfolioMonth: '2026-09-30'
    });
    console.log(`Scheme ${sc.code} (${sc.sheet}): Parsed ${res.holdings.length} holdings | Date: ${res.metadata.disclosureDate}`);
    const sumMktInr = res.holdings.reduce((sum, h) => sum + h.marketValueInInr, 0);
    const sumPct = res.holdings.reduce((sum, h) => sum + h.percentageOfNav, 0);
    console.log(`  Total Mkt Val: ₹${(sumMktInr / 10000000).toFixed(2)} Cr | Sum %: ${sumPct.toFixed(2)}%`);
  } catch (err) {
    console.log(`Scheme ${sc.code} FAILED: ${err.message}`);
  }
}
