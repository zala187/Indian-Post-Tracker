const path = require('path');

async function compare() {
  const { parseDisclosureWorkbook } = await import('../src/scraper/excelParser.js');
  const resFromParser = parseDisclosureWorkbook(
    path.resolve(__dirname, '../data/verified-disclosures/Monthly_HDFC_Mid_Cap_Fund_30_September_2026.xlsx'),
    { sheetName: 'MIDCAP', defaultPortfolioMonth: '2026-09-30' }
  );

  console.log(`excelParser.js extracted: ${resFromParser.holdings.length} holdings`);
  resFromParser.holdings.forEach((h, i) => {
    console.log(`[${i + 1}] ${h.isin} | ${h.name} | ${h.percentageOfNav}% | ₹${h.marketValueInInr}`);
  });
}

compare().catch(console.error);
