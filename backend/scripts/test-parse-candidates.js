import path from 'path';
import { fileURLToPath } from 'url';
import { parseDisclosureWorkbook } from '../src/scraper/excelParser.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const disclosuresDir = path.resolve(__dirname, '../data/verified-disclosures');

const candidates = [
  {
    name: 'Motilal Oswal Nasdaq 100 FoF',
    file: 'YO13_Motilal_Nasdaq100_FoF_September_2026.xlsx',
    sheet: 'YO13',
    month: '2026-09-30'
  },
  {
    name: 'Nippon India ELSS Tax Saver Fund',
    file: 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls',
    sheet: 'TS',
    month: '2026-09-30'
  },
  {
    name: 'Nippon India Balanced Advantage Fund',
    file: 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls',
    sheet: 'NE',
    month: '2026-09-30'
  },
  {
    name: 'Nippon India Index Fund - Nifty 50 Plan',
    file: 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls',
    sheet: 'NF',
    month: '2026-09-30'
  },
  {
    name: 'Baroda BNP Paribas India Consumption Fund',
    file: '69_baroda_bnpparibas_2024_09.xls',
    sheet: 'T0ME21',
    month: '2026-09-30'
  },
  {
    name: 'Baroda BNP Paribas Small Cap Fund',
    file: '69_baroda_bnpparibas_2024_09.xls',
    sheet: 'T0ME32',
    month: '2026-09-30'
  },
  {
    name: 'Baroda BNP Paribas Aggressive Hybrid Fund',
    file: '69_baroda_bnpparibas_2024_09.xls',
    sheet: 'T0ME19',
    month: '2026-09-30'
  }
];

for (const c of candidates) {
  const filePath = path.join(disclosuresDir, c.file);
  try {
    const res = parseDisclosureWorkbook(filePath, {
      sheetName: c.sheet,
      defaultPortfolioMonth: c.month
    });
    console.log(`\n======================================================`);
    console.log(`CANDIDATE: ${c.name} (${c.file} -> Sheet: ${c.sheet})`);
    console.log(`Total Extracted Holdings: ${res.holdings.length}`);
    console.log(`Total Value Extracted: ₹${(res.totalValueInInr / 1e7).toFixed(2)} Cr`);
    console.log(`Reported Date: ${res.disclosureDate}`);
    
    // Check asset type breakdown
    const types = {};
    for (const h of res.holdings) {
      types[h.assetType] = (types[h.assetType] || 0) + 1;
    }
    console.log('Asset Types:', types);
    console.log('Sample Top 3 Holdings:');
    res.holdings.slice(0, 3).forEach((h, i) => {
      console.log(`  ${i+1}. ${h.name} (${h.isin}) - ₹${(h.marketValueInInr/1e7).toFixed(2)} Cr (${h.percentageOfNav}%) [${h.assetType}]`);
    });
  } catch (err) {
    console.error(`FAILED: ${c.name}:`, err.message);
  }
}
