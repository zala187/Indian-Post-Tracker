const xlsx = require('xlsx');

function parseBarodaT0ME43() {
  const wb = xlsx.readFile('backend/data/verified-disclosures/69_baroda_bnpparibas_2024_09.xls');
  const rows = xlsx.utils.sheet_to_json(wb.Sheets['T0ME43'], { header: 1 });
  const positions = [];

  // Row 6: Corporate Bond DR GR
  positions.push({
    name: String(rows[6][1]).trim(),
    isin: String(rows[6][2]).trim(),
    assetType: 'MUTUAL_FUND_UNIT',
    qty: parseFloat(rows[6][4]),
    marketValueInInr: Math.round(parseFloat(rows[6][5]) * 100000 * 100) / 100,
    percentageOfNav: Math.round(parseFloat(rows[6][6]) * 100 * 1000) / 1000
  });

  // Row 7: Arbitrage Fund DR GR
  positions.push({
    name: String(rows[7][1]).trim(),
    isin: String(rows[7][2]).trim(),
    assetType: 'MUTUAL_FUND_UNIT',
    qty: parseFloat(rows[7][4]),
    marketValueInInr: Math.round(parseFloat(rows[7][5]) * 100000 * 100) / 100,
    percentageOfNav: Math.round(parseFloat(rows[7][6]) * 100 * 1000) / 1000
  });

  // Row 11: TREPS
  positions.push({
    name: 'Clearing Corporation of India Ltd (TREPS)',
    isin: 'SYN-TREPS-MKT',
    assetType: 'CASH_EQUIVALENT',
    qty: 0,
    marketValueInInr: Math.round(parseFloat(rows[11][5]) * 100000 * 100) / 100,
    percentageOfNav: Math.round(parseFloat(rows[11][6]) * 100 * 1000) / 1000
  });

  // Row 14: Net Receivables
  positions.push({
    name: 'Net Receivables / (Payables)',
    isin: 'SYN-NET-RECEIVABLES',
    assetType: 'CASH_EQUIVALENT',
    qty: 0,
    marketValueInInr: Math.round(parseFloat(rows[14][5]) * 100000 * 100) / 100,
    percentageOfNav: Math.round(parseFloat(rows[14][6]) * 100 * 1000) / 1000
  });

  return positions;
}

function parseBarodaT0ME44() {
  const wb = xlsx.readFile('backend/data/verified-disclosures/69_baroda_bnpparibas_2024_09.xls');
  const rows = xlsx.utils.sheet_to_json(wb.Sheets['T0ME44'], { header: 1 });
  const positions = [];

  // Row 6: Gold ETF
  positions.push({
    name: String(rows[6][1]).trim(),
    isin: String(rows[6][2]).trim(),
    assetType: 'MUTUAL_FUND_UNIT',
    qty: parseFloat(rows[6][4]),
    marketValueInInr: Math.round(parseFloat(rows[6][5]) * 100000 * 100) / 100,
    percentageOfNav: Math.round(parseFloat(rows[6][6]) * 100 * 1000) / 1000
  });

  // Row 9: Short Term Fund
  positions.push({
    name: String(rows[9][1]).trim(),
    isin: String(rows[9][2]).trim(),
    assetType: 'MUTUAL_FUND_UNIT',
    qty: parseFloat(rows[9][4]),
    marketValueInInr: Math.round(parseFloat(rows[9][5]) * 100000 * 100) / 100,
    percentageOfNav: Math.round(parseFloat(rows[9][6]) * 100 * 1000) / 1000
  });

  // Row 10: Large Cap Fund
  positions.push({
    name: String(rows[10][1]).trim(),
    isin: String(rows[10][2]).trim(),
    assetType: 'MUTUAL_FUND_UNIT',
    qty: parseFloat(rows[10][4]),
    marketValueInInr: Math.round(parseFloat(rows[10][5]) * 100000 * 100) / 100,
    percentageOfNav: Math.round(parseFloat(rows[10][6]) * 100 * 1000) / 1000
  });

  // Row 11: Dynamic Term Fund
  positions.push({
    name: String(rows[11][1]).trim(),
    isin: String(rows[11][2]).trim(),
    assetType: 'MUTUAL_FUND_UNIT',
    qty: parseFloat(rows[11][4]),
    marketValueInInr: Math.round(parseFloat(rows[11][5]) * 100000 * 100) / 100,
    percentageOfNav: Math.round(parseFloat(rows[11][6]) * 100 * 1000) / 1000
  });

  // Row 15: TREPS
  positions.push({
    name: 'Clearing Corporation of India Ltd (TREPS)',
    isin: 'SYN-TREPS-MKT',
    assetType: 'CASH_EQUIVALENT',
    qty: 0,
    marketValueInInr: Math.round(parseFloat(rows[15][5]) * 100000 * 100) / 100,
    percentageOfNav: Math.round(parseFloat(rows[15][6]) * 100 * 1000) / 1000
  });

  // Row 18: Net Receivables
  positions.push({
    name: 'Net Receivables / (Payables)',
    isin: 'SYN-NET-RECEIVABLES',
    assetType: 'CASH_EQUIVALENT',
    qty: 0,
    marketValueInInr: Math.round(parseFloat(rows[18][5]) * 100000 * 100) / 100,
    percentageOfNav: Math.round(parseFloat(rows[18][6]) * 100 * 1000) / 1000
  });

  return positions;
}

function parseBarodaT0ME41() {
  const wb = xlsx.readFile('backend/data/verified-disclosures/69_baroda_bnpparibas_2024_09.xls');
  const rows = xlsx.utils.sheet_to_json(wb.Sheets['T0ME41'], { header: 1 });
  const positions = [];

  for (let r = 6; r <= 66; r++) {
    const row = rows[r];
    if (!row || !row[2]) continue;
    positions.push({
      name: String(row[1]).trim(),
      isin: String(row[2]).trim(),
      assetType: 'EQUITY',
      qty: parseFloat(row[4]),
      marketValueInInr: Math.round(parseFloat(row[5]) * 100000 * 100) / 100,
      percentageOfNav: Math.round(parseFloat(row[6]) * 100 * 1000) / 1000
    });
  }

  // Row 73: G-Sec
  positions.push({
    name: String(rows[73][1]).trim(),
    isin: String(rows[73][2]).trim(),
    assetType: 'DEBT',
    qty: parseFloat(rows[73][4]),
    marketValueInInr: Math.round(parseFloat(rows[73][5]) * 100000 * 100) / 100,
    percentageOfNav: Math.round(parseFloat(rows[73][6]) * 100 * 1000) / 1000
  });

  // Row 79: TREPS
  positions.push({
    name: 'Clearing Corporation of India Ltd (TREPS)',
    isin: 'SYN-TREPS-MKT',
    assetType: 'CASH_EQUIVALENT',
    qty: 0,
    marketValueInInr: Math.round(parseFloat(rows[79][5]) * 100000 * 100) / 100,
    percentageOfNav: Math.round(parseFloat(rows[79][6]) * 100 * 1000) / 1000
  });

  // Row 84: Net Receivables
  positions.push({
    name: 'Net Receivables / (Payables)',
    isin: 'SYN-NET-RECEIVABLES',
    assetType: 'CASH_EQUIVALENT',
    qty: 0,
    marketValueInInr: Math.round(parseFloat(rows[84][5]) * 100000 * 100) / 100,
    percentageOfNav: Math.round(parseFloat(rows[84][6]) * 100 * 1000) / 1000
  });

  return positions;
}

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
    name: String(rows[67][1]).trim(),
    isin: String(rows[67][2]).trim(),
    assetType: 'DEBT',
    qty: parseFloat(rows[67][4]),
    marketValueInInr: Math.round(parseFloat(rows[67][5]) * 100000 * 100) / 100,
    percentageOfNav: Math.round(parseFloat(rows[67][6]) * 1000) / 1000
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

function parseTataTCORPBF() {
  const wb = xlsx.readFile('backend/data/evidence-closure-task25g/tata_all_schemes_2026_10.xlsx');
  const rows = xlsx.utils.sheet_to_json(wb.Sheets['TCORPBF'], { header: 1 });
  const positions = [];

  for (let r = 26; r <= 112; r++) {
    const row = rows[r];
    if (!row) continue;
    const name = row[1] ? String(row[1]).trim() : '';
    const isin = row[4] ? String(row[4]).trim() : null;
    const qty = row[5] !== undefined && typeof row[5] === 'number' ? row[5] : 0;
    const mktValLakhs = parseFloat(row[6]);
    const pctNav = parseFloat(row[7]);

    if (name.includes('TOTAL') || name.includes('Total') || name === 'NET ASSETS' || name === 'EQUITY & EQUITY RELATED' || name.startsWith('A)') || name.startsWith('B)')) continue;
    if (name === 'DEBT INSTRUMENTS' || name === '(I) GOVERNMENT SECURITIES' || name === '(II) STATE GOVERNMENT SECURITIES' || name.includes('BONDS') || name.includes('COMMERCIAL') || name.includes('CERTIFICATE') || name.includes('BILLS')) continue;
    if (isNaN(mktValLakhs) && isNaN(pctNav)) continue;

    let finalIsin = isin;
    let assetType = 'DEBT';

    if (name === '(I) TREPS') {
      finalIsin = 'SYN-TREPS-MKT';
      assetType = 'CASH_EQUIVALENT';
    } else if (name === 'J) REPO') {
      finalIsin = 'SYN-REPO-MKT';
      assetType = 'CASH_EQUIVALENT';
    } else if (name === 'CASH / NET CURRENT ASSET') {
      finalIsin = 'SYN-NET-RECEIVABLES';
      assetType = 'CASH_EQUIVALENT';
    } else if (name.includes('AIF') || (isin && isin.startsWith('INF'))) {
      assetType = 'MUTUAL_FUND_UNIT';
    }

    if (finalIsin) {
      positions.push({
        name,
        isin: finalIsin,
        assetType,
        qty,
        marketValueInInr: Math.round(mktValLakhs * 100000 * 100) / 100,
        percentageOfNav: Math.round(pctNav * 1000) / 1000
      });
    }
  }

  return positions;
}

function main() {
  const parsers = [
    { name: "Baroda Income Plus Arb FoF (153536)", fn: parseBarodaT0ME43 },
    { name: "Baroda Multi Asset FoF (153552)", fn: parseBarodaT0ME44 },
    { name: "Baroda Children's Fund (153171)", fn: parseBarodaT0ME41 },
    { name: "SBI Focused Fund (119834)", fn: parseSbiSfef },
    { name: "Tata Corporate Bond Fund (149361)", fn: parseTataTCORPBF }
  ];

  console.log("=== TESTING ALL 5 SCHEME PARSERS ===");
  for (const p of parsers) {
    const res = p.fn();
    const totalValCr = res.reduce((acc, pos) => acc + (pos.marketValueInInr / 10000000), 0);
    const totalWt = res.reduce((acc, pos) => acc + pos.percentageOfNav, 0);
    const hasNaN = res.some(pos => isNaN(pos.marketValueInInr) || isNaN(pos.percentageOfNav) || !pos.isin || !pos.name);
    console.log(`\nScheme: ${p.name}`);
    console.log(`  Count: ${res.length} positions`);
    console.log(`  Valuation Sum: ₹${totalValCr.toFixed(4)} Crores`);
    console.log(`  Weight Sum: ${totalWt.toFixed(4)}%`);
    console.log(`  Has NaN / invalid: ${hasNaN ? 'YES (ERROR)' : 'NO (CLEAN)'}`);
    if (hasNaN) {
      console.log('  Invalid items:', res.filter(pos => isNaN(pos.marketValueInInr) || isNaN(pos.percentageOfNav) || !pos.isin));
    }
  }
}

main();
