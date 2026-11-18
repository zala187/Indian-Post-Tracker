const path = require('path');
const xlsx = require('xlsx');

const dir = path.join(__dirname, '../data/verified-disclosures');
const wb = xlsx.readFile(path.join(dir, '78_groww_monthly_portfolio_2024_09.xlsx'));

async function checkGrowwWeights() {
  const { parseDisclosureWorkbook } = await import('../src/scraper/excelParser.js');
  console.log(`Groww sheets total: ${wb.SheetNames.length}`);
  let validCount = 0;
  let partialCount = 0;
  for (const sheetName of wb.SheetNames) {
    try {
      const parsed = parseDisclosureWorkbook(wb, { sheetName });
      const totalWeight = parsed.holdings.reduce((sum, h) => sum + h.percentageOfNav, 0);
      if (totalWeight >= 99.0 && totalWeight <= 101.5) {
        validCount++;
      } else {
        partialCount++;
        console.log(`  Groww sheet ${sheetName}: weight = ${totalWeight.toFixed(2)}% (${parsed.holdings.length} holdings)`);
      }
    } catch (e) {
      console.log(`  Groww sheet ${sheetName} error: ${e.message}`);
    }
  }
  console.log(`Groww: Valid 99.0-101.5% = ${validCount}, Partial/Other = ${partialCount}`);
}

checkGrowwWeights().catch(console.error);
