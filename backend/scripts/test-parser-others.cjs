const path = require('path');

async function testOthers() {
  const { parseDisclosureWorkbook } = await import('../src/scraper/excelParser.js');
  const disclosuresDir = path.resolve(__dirname, '../data/verified-disclosures');

  console.log('\nTesting Groww Large Cap (IB01):');
  const growwPath = path.join(disclosuresDir, '78_groww_monthly_portfolio_2024_09.xlsx');
  try {
    const growwRes = parseDisclosureWorkbook(growwPath, { sheetName: 'IB01', defaultPortfolioMonth: '2026-09-30' });
    console.log(`  Holdings: ${growwRes.holdings.length}`);
    const sumPct = growwRes.holdings.reduce((sum, h) => sum + h.percentageOfNav, 0);
    const sumVal = growwRes.holdings.reduce((sum, h) => sum + h.marketValueInInr, 0);
    console.log(`  Sum Pct: ${sumPct.toFixed(4)}% | Sum Val: ₹${(sumVal / 1e7).toFixed(2)} Cr`);
    console.log(`  Sample:`, growwRes.holdings.slice(0, 2));
  } catch (err) {
    console.log('  Groww error:', err.message);
  }

  console.log('\nTesting Baroda BNP Paribas Mid Cap (T0ME02):');
  const barodaPath = path.join(disclosuresDir, '69_baroda_bnpparibas_2024_09.xls');
  try {
    const barodaRes = parseDisclosureWorkbook(barodaPath, { sheetName: 'T0ME02', defaultPortfolioMonth: '2026-09-30' });
    console.log(`  Holdings: ${barodaRes.holdings.length}`);
    const sumPct = barodaRes.holdings.reduce((sum, h) => sum + h.percentageOfNav, 0);
    const sumVal = barodaRes.holdings.reduce((sum, h) => sum + h.marketValueInInr, 0);
    console.log(`  Sum Pct: ${sumPct.toFixed(4)}% | Sum Val: ₹${(sumVal / 1e7).toFixed(2)} Cr`);
    console.log(`  Sample:`, barodaRes.holdings.slice(0, 2));
  } catch (err) {
    console.log('  Baroda error:', err.message);
  }
}

testOthers().catch(console.error);
