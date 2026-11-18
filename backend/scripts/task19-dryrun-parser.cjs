const fs = require('fs');
const path = require('path');
const xlsx = require('../node_modules/xlsx');

const baseDataDir = path.resolve(__dirname, '../data/verified-disclosures');

function parseNipponSheet(filePath, sheetName) {
  const wb = xlsx.readFile(filePath);
  const sheet = wb.Sheets[sheetName];
  const rows = xlsx.utils.sheet_to_json(sheet, { header: 1 });
  const holdings = [];

  for (let r = 4; r < rows.length; r++) {
    const row = rows[r] || [];
    const text1 = String(row[1] || '').trim();
    const text2 = String(row[2] || '').trim();

    // Check for listed equity or synthetic instrument
    if (text1 && (text1.startsWith('IN') || text1.startsWith('SYN-'))) {
      const isin = text1;
      const name = text2;
      const industry = String(row[3] || '').trim();
      const quantity = typeof row[4] === 'number' ? row[4] : null;
      const mvalLakhs = typeof row[5] === 'number' ? row[5] : null;
      let pct = null;
      if (typeof row[6] === 'number') {
        pct = row[6] * 100;
      }
      if (mvalLakhs !== null && pct !== null) {
        holdings.push({
          rowIdx: r,
          isin,
          name,
          sector: industry,
          assetType: 'EQUITY',
          quantity,
          marketValueInInr: Math.round(mvalLakhs * 100000 * 100) / 100,
          percentageOfNav: Math.round(pct * 1000) / 1000,
          rawPct: pct
        });
      }
    } else if (text2.includes('Triparty Repo') && !text2.includes('Subtotal') && !text2.includes('Total')) {
      const mvalLakhs = typeof row[5] === 'number' ? row[5] : null;
      let pct = typeof row[6] === 'number' ? row[6] * 100 : null;
      if (mvalLakhs !== null && pct !== null) {
        holdings.push({
          rowIdx: r,
          isin: 'SYN-RBI-REV-REPO',
          name: 'Triparty Repo/ Reverse Repo Instrument',
          sector: 'Money Market',
          assetType: 'CASH_EQUIVALENT',
          quantity: null,
          marketValueInInr: Math.round(mvalLakhs * 100000 * 100) / 100,
          percentageOfNav: Math.round(pct * 1000) / 1000,
          rawPct: pct
        });
      }
    } else if (String(row[0] || '').includes('CCILMGN') || text2.includes('Cash Margin - CCIL')) {
      const mvalLakhs = typeof row[5] === 'number' ? row[5] : null;
      let pct = typeof row[6] === 'number' ? row[6] * 100 : null;
      if (mvalLakhs !== null && pct !== null && mvalLakhs > 0) {
        holdings.push({
          rowIdx: r,
          isin: 'SYN-CASHMARGINCC',
          name: 'Cash Margin - CCIL',
          sector: 'Others',
          assetType: 'CASH_EQUIVALENT',
          quantity: null,
          marketValueInInr: Math.round(mvalLakhs * 100000 * 100) / 100,
          percentageOfNav: Math.round(pct * 1000) / 1000,
          rawPct: pct
        });
      }
    }
  }
  return holdings;
}

function parseBarodaSheet(filePath, sheetName) {
  const wb = xlsx.readFile(filePath);
  const sheet = wb.Sheets[sheetName];
  const rows = xlsx.utils.sheet_to_json(sheet, { header: 1 });
  const holdings = [];

  for (let r = 4; r < rows.length; r++) {
    const row = rows[r] || [];
    const name = String(row[1] || '').trim();
    const isin = String(row[3] || '').trim();
    const industry = String(row[4] || '').trim();
    const quantity = typeof row[5] === 'number' ? row[5] : null;
    const mvalLakhs = typeof row[6] === 'number' ? row[6] : null;
    let pct = typeof row[7] === 'number' ? row[7] * 100 : null;

    if (isin && isin.startsWith('IN')) {
      if (mvalLakhs !== null && pct !== null) {
        holdings.push({
          rowIdx: r,
          isin,
          name,
          sector: industry,
          assetType: 'EQUITY',
          quantity,
          marketValueInInr: Math.round(mvalLakhs * 100000 * 100) / 100,
          percentageOfNav: Math.round(pct * 1000) / 1000,
          rawPct: pct
        });
      }
    } else if (name.includes('TREPS') || name.includes('Reverse Repo') || name.includes('Triparty')) {
      if (mvalLakhs !== null && pct !== null) {
        holdings.push({
          rowIdx: r,
          isin: 'SYN-BARODA-TREPS',
          name: name || 'TREPS / Reverse Repo Investments',
          sector: 'Money Market',
          assetType: 'CASH_EQUIVALENT',
          quantity: null,
          marketValueInInr: Math.round(mvalLakhs * 100000 * 100) / 100,
          percentageOfNav: Math.round(pct * 1000) / 1000,
          rawPct: pct
        });
      }
    }
  }
  return holdings;
}

console.log('Testing Nippon Innovation (IT):');
const itHoldings = parseNipponSheet(path.join(baseDataDir, 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls'), 'IT');
console.log('  Count:', itHoldings.length, '| % Sum:', itHoldings.reduce((s, h) => s + h.rawPct, 0).toFixed(4));

console.log('Testing Nippon MNC (MC):');
const mcHoldings = parseNipponSheet(path.join(baseDataDir, 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls'), 'MC');
console.log('  Count:', mcHoldings.length, '| % Sum:', mcHoldings.reduce((s, h) => s + h.rawPct, 0).toFixed(4));

console.log('Testing Baroda Large Cap (T0ME04):');
const bLargeHoldings = parseBarodaSheet(path.join(baseDataDir, '69_baroda_bnpparibas_2024_09.xls'), 'T0ME04');
console.log('  Count:', bLargeHoldings.length, '| % Sum:', bLargeHoldings.reduce((s, h) => s + h.rawPct, 0).toFixed(4));

console.log('Testing Baroda Focused (T0ME20):');
const bFocusedHoldings = parseBarodaSheet(path.join(baseDataDir, '69_baroda_bnpparibas_2024_09.xls'), 'T0ME20');
console.log('  Count:', bFocusedHoldings.length, '| % Sum:', bFocusedHoldings.reduce((s, h) => s + h.rawPct, 0).toFixed(4));

console.log('Testing Baroda Flexi Cap (T0ME25):');
const bFlexiHoldings = parseBarodaSheet(path.join(baseDataDir, '69_baroda_bnpparibas_2024_09.xls'), 'T0ME25');
console.log('  Count:', bFlexiHoldings.length, '| % Sum:', bFlexiHoldings.reduce((s, h) => s + h.rawPct, 0).toFixed(4));
