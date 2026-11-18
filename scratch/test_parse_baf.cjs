const path = require('path');

async function testParseBaf() {
  const { parseDisclosureWorkbook } = await import('../backend/src/scraper/excelParser.js');
  const { BaseAmcAdapter } = await import('../backend/src/scraper/adapters/BaseAmcAdapter.js');
  
  const filePath = path.resolve(__dirname, '../backend/data/verified-disclosures/5_icici_baf_2024_10.xlsx');
  
  const parsed = parseDisclosureWorkbook(filePath, {
    sheetName: 'Portfolio_Disclosure',
    defaultPortfolioMonth: '2024-10-31'
  });
  
  console.log('Parsed metadata:', parsed.metadata);
  console.log(`Parsed ${parsed.holdings.length} holdings:`);
  parsed.holdings.forEach((h, i) => console.log(`  ${i+1}. ${h.name.padEnd(45)} | ${h.isin} | ${h.assetType.padEnd(15)} | ${h.percentageOfNav}%`));
  
  const adapter = new BaseAmcAdapter({
    amcCode: 'icici-prudential-mf',
    amcName: 'ICICI Prudential Asset Management Company Limited'
  });
  
  const validation = adapter.validateHoldings(parsed.holdings);
  console.log('\nValidation result:', validation);
}

testParseBaf();
