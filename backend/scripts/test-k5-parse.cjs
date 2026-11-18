const path = require('path');
const { parseDisclosureWorkbook } = require('../src/scraper/excelParser.js');

async function testParseK5() {
  const filePath = path.resolve(__dirname, '../data/verified-disclosures/NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls');
  const result = await parseDisclosureWorkbook(filePath, {
    sheetName: 'K5',
    defaultPortfolioMonth: '2026-09-30'
  });
  console.log('Result for K5:');
  console.log('Scheme Name:', result.schemeName);
  console.log('Reporting Date:', result.portfolioMonth);
  console.log('AUM (INR):', result.totalMarketValueInInr);
  console.log('Holdings count:', result.holdings.length);
  console.log('Holdings summary:');
  result.holdings.forEach((h, i) => {
    console.log(`  ${i+1}. ISIN: ${h.isin}, Name: ${h.name}, AssetType: ${h.assetType}, Value: ${h.marketValueInInr}, %: ${h.percentageOfNav}`);
  });
  const totalWeight = result.holdings.reduce((sum, h) => sum + (h.percentageOfNav || 0), 0);
  console.log('Total Weight %:', totalWeight.toFixed(4));
}

testParseK5().catch(console.error);
