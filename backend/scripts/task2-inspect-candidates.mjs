import xlsx from 'xlsx';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const disclosuresDir = path.resolve(__dirname, '../data/verified-disclosures');
const navAllPath = path.resolve(disclosuresDir, 'NAVAll.txt');
const navText = fs.readFileSync(navAllPath, 'utf-8');
const navLines = navText.split('\n');

const candidates = [
  // PPFAS
  { amc: 'PPFAS', code: '147481', name: 'Parag Parikh ELSS Tax Saver Fund', file: 'PPTSF_PPFAS_Monthly_Portfolio_Report_September_30_2026.xlsx', sheet: 'PPTSF' },
  { amc: 'PPFAS', code: '143269', name: 'Parag Parikh Liquid Fund', file: 'PPLF_PPFAS_Monthly_Portfolio_Report_September_30_2026.xlsx', sheet: 'PPLF' },
  { amc: 'PPFAS', code: '148958', name: 'Parag Parikh Conservative Hybrid Fund', file: 'PPCHF_PPFAS_Monthly_Portfolio_Report_September_30_2026.xlsx', sheet: 'PPCHF' },

  // SBI
  { amc: 'SBI', code: '119727', name: 'SBI Focused Fund', file: 'sbi-focused-fund-monthly-portfolio---september-2026.xlsx', sheet: 'SFEF' },
  { amc: 'SBI', code: '119721', name: 'SBI Large & Midcap Fund', file: 'sbi-large-midcap-fund-monthly-portfolio---september-2026.xlsx', sheet: 'SLMF' },

  // Nippon India
  { amc: 'Nippon', code: '118778', name: 'Nippon India Small Cap Fund', file: 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls', sheet: 'SC' },
  { amc: 'Nippon', code: '118650', name: 'Nippon India Multi Cap Fund', file: 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls', sheet: 'EO' },
  { amc: 'Nippon', code: '118759', name: 'Nippon India Pharma Fund', file: 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls', sheet: 'PH' },

  // Groww
  { amc: 'Groww', code: '119133', name: 'Groww Large Cap Fund', file: '78_groww_monthly_portfolio_2024_09.xlsx', sheet: 'IB01' },
  { amc: 'Groww', code: '141808', name: 'Groww ELSS Tax Saver Fund', file: '78_groww_monthly_portfolio_2024_09.xlsx', sheet: 'IB11' },

  // Motilal Oswal (Alternate)
  { amc: 'Motilal Oswal', code: '145552', name: 'Motilal Oswal Nasdaq 100 FoF', file: 'YO13_Motilal_Nasdaq100_FoF_September_2026.xlsx', sheet: 'YO13' },
];

console.log('=== CANDIDATE SCHEMES AUDIT ===\n');

for (const c of candidates) {
  console.log(`------------------------------------------------------------`);
  console.log(`Candidate: ${c.name} (${c.code}) - AMC: ${c.amc}`);
  
  // 1. Verify AMFI Master Record
  const amfiLine = navLines.find(l => l.startsWith(`${c.code};`));
  if (amfiLine) {
    const tokens = amfiLine.trim().split(';');
    console.log(`  AMFI Master: Code=${tokens[0]} | ISIN=${tokens[1]} | Name=${tokens[3]} | Plan=${tokens[4]} | Option=${tokens[5]}`);
  } else {
    console.log(`  AMFI Master: NOT FOUND for code ${c.code}`);
  }

  // 2. Check File & Sheet
  const filePath = path.join(disclosuresDir, c.file);
  if (!fs.existsSync(filePath)) {
    console.log(`  File NOT FOUND: ${c.file}`);
    continue;
  }
  
  try {
    const wb = xlsx.readFile(filePath);
    const hasSheet = wb.SheetNames.includes(c.sheet);
    console.log(`  Workbook: ${c.file} | Sheet ${c.sheet}: ${hasSheet ? 'EXISTS' : 'NOT FOUND (Available: ' + wb.SheetNames.slice(0, 5).join(', ') + '...)'}`);
  } catch (err) {
    console.log(`  Workbook Read Error: ${err.message}`);
  }
}
