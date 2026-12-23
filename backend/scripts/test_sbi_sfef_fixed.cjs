const xlsx = require('xlsx');

function parseSbiSfef() {
  const wb = xlsx.readFile('backend/data/verified-disclosures/sbi-focused-fund-monthly-portfolio---september-2026.xlsx');
  const rows = xlsx.utils.sheet_to_json(wb.Sheets['SFEF'], { header: 1 });
  const positions = [];

  // Indian equities: rows 10 to 33
  for (let r = 10; r <= 33; r++) {
    const row = rows[r];
    if (!row || !row[2]) continue;
    positions.push({
      name: String(row[2]).trim(),
      isin: String(row[3]).trim(),
      assetType: 'EQUITY',
      qty: parseFloat(row[5]),
      marketValueInInr: Math.round(parseFloat(row[6]) * 100000 * 100) / 100,
      percentageOfNav: Math.round(parseFloat(row[7]) * 1000) / 1000
    });
  }

  // Row 37: CCD
  positions.push({
    name: String(rows[37][2]).trim(),
    isin: String(rows[37][3]).trim(),
    assetType: 'DEBT',
    qty: parseFloat(rows[37][5]),
    marketValueInInr: Math.round(parseFloat(rows[37][6]) * 100000 * 100) / 100,
    percentageOfNav: Math.round(parseFloat(rows[37][7]) * 1000) / 1000
  });

  // Rows 41 and 42: Foreign Equities
  positions.push({
    name: String(rows[41][2]).trim(),
    isin: String(rows[41][3]).trim(),
    assetType: 'EQUITY',
    qty: parseFloat(rows[41][5]),
    marketValueInInr: Math.round(parseFloat(rows[41][6]) * 100000 * 100) / 100,
    percentageOfNav: Math.round(parseFloat(rows[41][7]) * 1000) / 1000
  });
  positions.push({
    name: String(rows[42][2]).trim(),
    isin: String(rows[42][3]).trim(),
    assetType: 'EQUITY',
    qty: parseFloat(rows[42][5]),
    marketValueInInr: Math.round(parseFloat(rows[42][6]) * 100000 * 100) / 100,
    percentageOfNav: Math.round(parseFloat(rows[42][7]) * 1000) / 1000
  });

  // Row 67: T-Bill
  positions.push({
    name: String(rows[67][2]).trim(),
    isin: String(rows[67][3]).trim(),
    assetType: 'DEBT',
    qty: parseFloat(rows[67][5]),
    marketValueInInr: Math.round(parseFloat(rows[67][6]) * 100000 * 100) / 100,
    percentageOfNav: Math.round(parseFloat(rows[67][7]) * 1000) / 1000
  });

  // Row 84: TREPS
  positions.push({
    name: 'TREPS / Reverse Repo Investments',
    isin: 'SYN-TREPS-MKT',
    assetType: 'CASH_EQUIVALENT',
    qty: 0,
    marketValueInInr: Math.round(parseFloat(rows[84][6]) * 100000 * 100) / 100,
    percentageOfNav: Math.round(parseFloat(rows[84][7]) * 1000) / 1000
  });

  // Row 88: Margin amount for derivatives
  positions.push({
    name: 'Margin amount for Derivative positions',
    isin: 'SYN-CASHMARGINDE',
    assetType: 'CASH_EQUIVALENT',
    qty: 0,
    marketValueInInr: Math.round(parseFloat(rows[88][6]) * 100000 * 100) / 100,
    percentageOfNav: Math.round(parseFloat(rows[88][7]) * 1000) / 1000
  });

  // Row 89: Net Receivable / Payable
  positions.push({
    name: 'Net Current Assets / (Liabilities)',
    isin: 'SYN-NET-RECEIVABLES',
    assetType: 'CASH_EQUIVALENT',
    qty: 0,
    marketValueInInr: Math.round(parseFloat(rows[89][6]) * 100000 * 100) / 100,
    percentageOfNav: Math.round(parseFloat(rows[89][7]) * 1000) / 1000
  });

  return positions;
}

const res = parseSbiSfef();
const totalValCr = res.reduce((acc, pos) => acc + (pos.marketValueInInr / 10000000), 0);
const totalWt = res.reduce((acc, pos) => acc + pos.percentageOfNav, 0);
console.log('SBI Focused Fund Parsed:');
console.log('  Count:', res.length);
console.log('  Valuation Sum: ₹', totalValCr.toFixed(4), 'Crores');
console.log('  Weight Sum:', totalWt.toFixed(4), '%');
console.table(res.slice(-5));
