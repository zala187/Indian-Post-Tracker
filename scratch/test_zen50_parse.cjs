const { parseDisclosureWorkbook } = require('../backend/src/scraper/excelParser.js');
const path = require('path');

const filePath = path.resolve('backend/data/verified-disclosures/49_zerodha_nifty50etf_2026_10.xlsx');
const parsed = parseDisclosureWorkbook(filePath, { sheetName: 'ZEN50' });

const sumWeights = parsed.holdings.reduce((sum, h) => sum + (h.percentageOfNav || 0), 0);
console.log(`ZEN50 parsed: ${parsed.holdings.length} holdings. Sum of weights: ${sumWeights.toFixed(4)}%`);
console.log(`Tolerance check (99.0% - 101.5%): ${sumWeights >= 99.0 && sumWeights <= 101.5 ? 'VALID' : 'BLOCKED_WEIGHT_VARIANCE'}`);
