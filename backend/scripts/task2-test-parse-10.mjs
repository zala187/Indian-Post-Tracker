import path from 'path';
import { fileURLToPath } from 'url';
import { parseDisclosureWorkbook } from '../src/scraper/excelParser.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const disclosuresDir = path.resolve(__dirname, '../data/verified-disclosures');

const candidateSchemes = [
  { code: '147481', name: 'Parag Parikh ELSS Tax Saver Fund', file: 'PPTSF_PPFAS_Monthly_Portfolio_Report_September_30_2026.xlsx', sheet: 'PPTSF' },
  { code: '143269', name: 'Parag Parikh Liquid Fund', file: 'PPLF_PPFAS_Monthly_Portfolio_Report_September_30_2026.xlsx', sheet: 'PPLF' },
  { code: '148958', name: 'Parag Parikh Conservative Hybrid Fund', file: 'PPCHF_PPFAS_Monthly_Portfolio_Report_September_30_2026.xlsx', sheet: 'PPCHF' },
  { code: '119727', name: 'SBI Focused Fund', file: 'sbi-focused-fund-monthly-portfolio---september-2026.xlsx', sheet: 'SFEF' },
  { code: '119721', name: 'SBI Large & Midcap Fund', file: 'sbi-large-midcap-fund-monthly-portfolio---september-2026.xlsx', sheet: 'SLMF' },
  { code: '118778', name: 'Nippon India Small Cap Fund', file: 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls', sheet: 'SC' },
  { code: '118650', name: 'Nippon India Multi Cap Fund', file: 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls', sheet: 'EO' },
  { code: '118759', name: 'Nippon India Pharma Fund', file: 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls', sheet: 'PH' },
  { code: '119133', name: 'Groww Large Cap Fund', file: '78_groww_monthly_portfolio_2024_09.xlsx', sheet: 'IB01' },
  { code: '141808', name: 'Groww ELSS Tax Saver Fund', file: '78_groww_monthly_portfolio_2024_09.xlsx', sheet: 'IB11' },
];

console.log('=== TESTING PARSER ON 10 CANDIDATE SCHEMES ===\n');

for (const s of candidateSchemes) {
  const filePath = path.join(disclosuresDir, s.file);
  try {
    const res = parseDisclosureWorkbook(filePath, {
      sheetName: s.sheet,
      defaultPortfolioMonth: '2026-09-30',
    });
    console.log(`✓ Scheme ${s.code} (${s.name}):`);
    console.log(`    Holdings Count:  ${res.holdings.length}`);
    console.log(`    Disclosed AUM:   ₹${res.metadata.disclosedAumCrores} Cr`);
    console.log(`    Benchmark:       ${res.metadata.benchmark || 'None'}`);
    console.log(`    Turnover:        ${res.metadata.turnoverRatio !== null ? `${res.metadata.turnoverRatio}%` : 'null'}`);
    console.log(`    Reporting Month: ${res.metadata.disclosureDate}`);
  } catch (err) {
    console.error(`✗ Scheme ${s.code} (${s.name}) FAILED: ${err.message}`);
  }
}
