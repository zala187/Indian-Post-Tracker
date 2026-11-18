const path = require('path');

async function test() {
  const { parseDisclosureWorkbook } = await import('../src/scraper/excelParser.js');
  const dir = path.join(__dirname, '../data/verified-disclosures');

  console.log('Testing SBI SLMF with excelParser:');
  const sbiRes = parseDisclosureWorkbook(path.join(dir, '6_sbi_all_schemes_2024_09.xlsx'), {
    sheetName: 'SLMF',
    defaultPortfolioMonth: '2026-09-30',
  });
  console.log(`SBI SLMF: ${sbiRes.holdings.length} holdings parsed.`);
  console.log(`Metadata:`, sbiRes.metadata);
  if (sbiRes.holdings.length > 0) {
    console.log('Sample holding 1:', sbiRes.holdings[0]);
    console.log('Sample holding last:', sbiRes.holdings[sbiRes.holdings.length - 1]);
    const totalWeight = sbiRes.holdings.reduce((sum, h) => sum + h.percentageOfNav, 0);
    console.log(`Total Weight: ${totalWeight.toFixed(2)}%`);
  }

  console.log('\nTesting Tata TBFSF with excelParser:');
  const tataRes = parseDisclosureWorkbook(path.join(dir, '71_tata_all_schemes_2024_09.xlsx'), {
    sheetName: 'TBFSF',
    defaultPortfolioMonth: '2026-09-30',
  });
  console.log(`Tata TBFSF: ${tataRes.holdings.length} holdings parsed.`);
  console.log(`Metadata:`, tataRes.metadata);
  if (tataRes.holdings.length > 0) {
    console.log('Sample holding 1:', tataRes.holdings[0]);
    console.log('Sample holding last:', tataRes.holdings[tataRes.holdings.length - 1]);
    const totalWeight = tataRes.holdings.reduce((sum, h) => sum + h.percentageOfNav, 0);
    console.log(`Total Weight: ${totalWeight.toFixed(2)}%`);
  }
}

test().catch(console.error);
