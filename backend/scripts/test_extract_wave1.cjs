const xlsx = require('xlsx');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

function getSha256(filePath) {
  const fileBuffer = fs.readFileSync(filePath);
  return crypto.createHash('sha256').update(fileBuffer).digest('hex');
}

// 1. Parse Zerodha LargeMidcap 250 (Scheme 152156)
function parseZerodhaLargeMid250() {
  const filePath = 'backend/data/verified-disclosures/49_zerodha_largemid250_2026_10.xlsx';
  const sha256 = getSha256(filePath);
  const wb = xlsx.readFile(filePath);
  const ws = wb.Sheets['ZN250'];
  const data = xlsx.utils.sheet_to_json(ws, { header: 1 });

  const totalAumLakhs = 159371.545835;
  const positions = [];

  // Rows 7 to 255: Equities (249)
  for (let r = 7; r <= 255; r++) {
    const row = data[r];
    if (row && row[2]) { // ISIN
      const isin = String(row[2]).trim();
      const name = String(row[1] || '').trim();
      const sector = String(row[3] || '').trim();
      const quantity = row[4] !== undefined && row[4] !== null ? parseFloat(row[4]) : null;
      const marketValLakhs = parseFloat(row[5]);
      const marketValInr = Math.round(marketValLakhs * 100000 * 100) / 100;
      const weight = (marketValLakhs / totalAumLakhs) * 100;

      positions.push({
        isin,
        name,
        sector,
        assetType: 'EQUITY',
        quantity,
        marketValLakhs,
        marketValInr,
        percentageOfNav: Math.round(weight * 1000) / 1000
      });
    }
  }

  // Row 293: REIT (INE041025011 Embassy Office Parks REIT)
  const rReit = data[293];
  if (rReit && rReit[2]) {
    const isin = String(rReit[2]).trim();
    const name = String(rReit[1] || '').trim();
    const sector = 'Real Estate';
    const quantity = rReit[4] !== undefined ? parseFloat(rReit[4]) : null;
    const marketValLakhs = parseFloat(rReit[5]);
    const marketValInr = Math.round(marketValLakhs * 100000 * 100) / 100;
    const weight = (marketValLakhs / totalAumLakhs) * 100;

    positions.push({
      isin,
      name,
      sector,
      assetType: 'EQUITY',
      quantity,
      marketValLakhs,
      marketValInr,
      percentageOfNav: Math.round(weight * 1000) / 1000
    });
  }

  // Row 297: TREPS
  const rTreps = data[297];
  if (rTreps) {
    const marketValLakhs = parseFloat(rTreps[5]);
    const marketValInr = Math.round(marketValLakhs * 100000 * 100) / 100;
    const weight = (marketValLakhs / totalAumLakhs) * 100;
    positions.push({
      isin: 'SYN-TREPS-MKT',
      name: 'Triparty Repo (TREPS) / Clearing Corporation of India',
      sector: 'Money Market',
      assetType: 'CASH_EQUIVALENT',
      quantity: null,
      marketValLakhs,
      marketValInr,
      percentageOfNav: Math.round(weight * 1000) / 1000
    });
  }

  // Row 301: NCA
  const rNca = data[301];
  if (rNca) {
    const marketValLakhs = parseFloat(rNca[4] || rNca[5]);
    const marketValInr = Math.round(marketValLakhs * 100000 * 100) / 100;
    const weight = (marketValLakhs / totalAumLakhs) * 100;
    positions.push({
      isin: 'SYN-NET-RECEIVABLES',
      name: 'Net Receivables / (Payables) & Other Current Assets',
      sector: 'Cash & Net Current Assets',
      assetType: 'CASH_EQUIVALENT',
      quantity: null,
      marketValLakhs,
      marketValInr,
      percentageOfNav: Math.round(weight * 1000) / 1000
    });
  }

  return {
    schemeCode: '152156',
    schemeName: 'Zerodha CASE Nifty LargeMidcap 250 Index Fund',
    isin: 'INF0R8F01018',
    amcId: 49,
    portfolioMonth: new Date('2026-10-31'),
    sourceFile: path.basename(filePath),
    sourceSha256: sha256,
    sheetName: 'ZN250',
    totalAumLakhs,
    positions
  };
}

// 2. Parse Zerodha ELSS (Scheme 152157)
function parseZerodhaELSS() {
  const filePath = 'backend/data/verified-disclosures/49_zerodha_elss_2026_10.xlsx';
  const sha256 = getSha256(filePath);
  const wb = xlsx.readFile(filePath);
  const ws = wb.Sheets['ZELSS'];
  const data = xlsx.utils.sheet_to_json(ws, { header: 1 });

  const totalAumLakhs = 27950.1784554;
  const positions = [];

  // Rows 7 to 255: Equities (249)
  for (let r = 7; r <= 255; r++) {
    const row = data[r];
    if (row && row[2]) {
      const isin = String(row[2]).trim();
      const name = String(row[1] || '').trim();
      const sector = String(row[3] || '').trim();
      const quantity = row[4] !== undefined && row[4] !== null ? parseFloat(row[4]) : null;
      const marketValLakhs = parseFloat(row[5]);
      const marketValInr = Math.round(marketValLakhs * 100000 * 100) / 100;
      const weight = (marketValLakhs / totalAumLakhs) * 100;

      positions.push({
        isin,
        name,
        sector,
        assetType: 'EQUITY',
        quantity,
        marketValLakhs,
        marketValInr,
        percentageOfNav: Math.round(weight * 1000) / 1000
      });
    }
  }

  // Row 293: REIT (INE041025011)
  const rReit = data[293];
  if (rReit && rReit[2]) {
    const isin = String(rReit[2]).trim();
    const name = String(rReit[1] || '').trim();
    const sector = 'Real Estate';
    const quantity = rReit[4] !== undefined ? parseFloat(rReit[4]) : null;
    const marketValLakhs = parseFloat(rReit[5]);
    const marketValInr = Math.round(marketValLakhs * 100000 * 100) / 100;
    const weight = (marketValLakhs / totalAumLakhs) * 100;

    positions.push({
      isin,
      name,
      sector,
      assetType: 'EQUITY',
      quantity,
      marketValLakhs,
      marketValInr,
      percentageOfNav: Math.round(weight * 1000) / 1000
    });
  }

  // Row 297: TREPS
  const rTreps = data[297];
  if (rTreps) {
    const marketValLakhs = parseFloat(rTreps[5]);
    const marketValInr = Math.round(marketValLakhs * 100000 * 100) / 100;
    const weight = (marketValLakhs / totalAumLakhs) * 100;
    positions.push({
      isin: 'SYN-TREPS-MKT',
      name: 'Triparty Repo (TREPS) / Clearing Corporation of India',
      sector: 'Money Market',
      assetType: 'CASH_EQUIVALENT',
      quantity: null,
      marketValLakhs,
      marketValInr,
      percentageOfNav: Math.round(weight * 1000) / 1000
    });
  }

  // Row 301: NCA
  const rNca = data[301];
  if (rNca) {
    const marketValLakhs = parseFloat(rNca[4] || rNca[5]);
    const marketValInr = Math.round(marketValLakhs * 100000 * 100) / 100;
    const weight = (marketValLakhs / totalAumLakhs) * 100;
    positions.push({
      isin: 'SYN-NET-RECEIVABLES',
      name: 'Net Receivables / (Payables) & Other Current Assets',
      sector: 'Cash & Net Current Assets',
      assetType: 'CASH_EQUIVALENT',
      quantity: null,
      marketValLakhs,
      marketValInr,
      percentageOfNav: Math.round(weight * 1000) / 1000
    });
  }

  return {
    schemeCode: '152157',
    schemeName: 'Zerodha CASE ELSS Tax Saver Nifty LargeMidcap 250 Index Fund',
    isin: 'INF0R8F01026',
    amcId: 49,
    portfolioMonth: new Date('2026-10-31'),
    sourceFile: path.basename(filePath),
    sourceSha256: sha256,
    sheetName: 'ZELSS',
    totalAumLakhs,
    positions
  };
}

// 3. Parse Zerodha Nifty 50 ETF (Scheme 153905)
function parseZerodhaNifty50ETF() {
  const filePath = 'backend/data/verified-disclosures/49_zerodha_nifty50etf_2026_10.xlsx';
  const sha256 = getSha256(filePath);
  const wb = xlsx.readFile(filePath);
  const ws = wb.Sheets['ZEN50'];
  const data = xlsx.utils.sheet_to_json(ws, { header: 1 });

  const totalAumLakhs = 7622.467779;
  const positions = [];

  // Rows 7 to 56: 50 Equities
  for (let r = 7; r <= 56; r++) {
    const row = data[r];
    if (row && row[2]) {
      const isin = String(row[2]).trim();
      const name = String(row[1] || '').trim();
      const sector = String(row[3] || '').trim();
      const quantity = row[4] !== undefined && row[4] !== null ? parseFloat(row[4]) : null;
      const marketValLakhs = parseFloat(row[5]);
      const marketValInr = Math.round(marketValLakhs * 100000 * 100) / 100;
      const weight = (marketValLakhs / totalAumLakhs) * 100;
      positions.push({
        isin,
        name,
        sector,
        assetType: 'EQUITY',
        quantity,
        marketValLakhs,
        marketValInr,
        percentageOfNav: Math.round(weight * 1000) / 1000
      });
    }
  }

  // Row 94: TREPS
  const rTreps = data[94];
  if (rTreps) {
    const marketValLakhs = parseFloat(rTreps[5]);
    const marketValInr = Math.round(marketValLakhs * 100000 * 100) / 100;
    const weight = (marketValLakhs / totalAumLakhs) * 100;
    positions.push({
      isin: 'SYN-TREPS-MKT',
      name: 'Triparty Repo (TREPS) / Clearing Corporation of India',
      sector: 'Money Market',
      assetType: 'CASH_EQUIVALENT',
      quantity: null,
      marketValLakhs,
      marketValInr,
      percentageOfNav: Math.round(weight * 1000) / 1000
    });
  }

  // Row 98: NCA
  const rNca = data[98];
  if (rNca) {
    const marketValLakhs = parseFloat(rNca[4] || rNca[5]);
    const marketValInr = Math.round(marketValLakhs * 100000 * 100) / 100;
    const weight = (marketValLakhs / totalAumLakhs) * 100;
    positions.push({
      isin: 'SYN-NET-RECEIVABLES',
      name: 'Net Receivables / (Payables) & Other Current Assets',
      sector: 'Cash & Net Current Assets',
      assetType: 'CASH_EQUIVALENT',
      quantity: null,
      marketValLakhs,
      marketValInr,
      percentageOfNav: Math.round(weight * 1000) / 1000
    });
  }

  return {
    schemeCode: '153905',
    schemeName: 'Zerodha CASE Nifty 50 ETF',
    isin: 'INF0R8F01166',
    amcId: 49,
    portfolioMonth: new Date('2026-10-31'),
    sourceFile: path.basename(filePath),
    sourceSha256: sha256,
    sheetName: 'ZEN50',
    totalAumLakhs,
    positions
  };
}

// 4. Parse Groww Multi Asset Allocation Fund (Scheme 153821)
function parseGrowwMultiAsset() {
  const filePath = 'backend/data/verified-disclosures/78_groww_monthly_portfolio_2024_09.xlsx';
  const sha256 = getSha256(filePath);
  const wb = xlsx.readFile(filePath);
  const ws = wb.Sheets['IB49'];
  const data = xlsx.utils.sheet_to_json(ws, { header: 1 });

  const totalAumLakhs = 37274.9409433;
  const positions = [];

  for (let r = 5; r <= 134; r++) {
    const row = data[r];
    if (!row) continue;
    const isin = row[1] ? String(row[1]).trim() : null;
    const name = row[2] ? String(row[2]).trim() : null;
    const sector = row[3] ? String(row[3]).trim() : 'Other';
    const quantity = row[4] !== undefined && row[4] !== null && typeof row[4] === 'number' ? row[4] : null;
    const marketValLakhs = parseFloat(row[5]);

    if (isNaN(marketValLakhs)) continue;
    if (name && (name.includes('Sub Total') || name.includes('Total') || name.includes('Grand Total'))) {
      continue;
    }

    let finalIsin = isin;
    let assetType = 'EQUITY';

    if (r >= 5 && r <= 71) {
      assetType = 'EQUITY';
    } else if (r >= 78 && r <= 87) {
      assetType = 'EQUITY';
      finalIsin = `DERIV-${name.replace(/[^a-zA-Z0-9]/g, '-').slice(0, 30)}`;
    } else if (r >= 92 && r <= 94) {
      assetType = 'DEBT';
    } else if (r >= 104 && r <= 114) {
      assetType = 'CASH_EQUIVALENT';
    } else if (r >= 118 && r <= 120) {
      assetType = 'EQUITY';
    } else if (r >= 123 && r <= 126) {
      assetType = 'MUTUAL_FUND_UNIT';
    } else if (r >= 129 && r <= 130) {
      assetType = 'CASH_EQUIVALENT';
      finalIsin = 'SYN-TREPS-MKT';
    } else if (r >= 133 && r <= 134) {
      assetType = 'CASH_EQUIVALENT';
      finalIsin = 'SYN-NET-RECEIVABLES';
    }

    if (finalIsin) {
      const weight = (marketValLakhs / totalAumLakhs) * 100;
      positions.push({
        isin: finalIsin,
        name: name || finalIsin,
        sector: sector || 'Other',
        assetType,
        quantity,
        marketValLakhs,
        marketValInr: Math.round(marketValLakhs * 100000 * 100) / 100,
        percentageOfNav: Math.round(weight * 1000) / 1000
      });
    }
  }

  return {
    schemeCode: '153821',
    schemeName: 'Groww Multi Asset Allocation Fund',
    isin: 'INF666M01MA9',
    amcId: 41,
    portfolioMonth: new Date('2026-09-30'),
    sourceFile: path.basename(filePath),
    sourceSha256: sha256,
    sheetName: 'IB49',
    totalAumLakhs,
    positions
  };
}

// 5. Parse Groww Arbitrage Fund (Scheme 154320)
function parseGrowwArbitrage() {
  const filePath = 'backend/data/verified-disclosures/78_groww_monthly_portfolio_2024_09.xlsx';
  const sha256 = getSha256(filePath);
  const wb = xlsx.readFile(filePath);
  const ws = wb.Sheets['IB67'];
  const data = xlsx.utils.sheet_to_json(ws, { header: 1 });

  const totalAumLakhs = 6962.6011186;
  const positions = [];

  for (let r = 5; r <= 118; r++) {
    const row = data[r];
    if (!row) continue;
    const isin = row[1] ? String(row[1]).trim() : null;
    const name = row[2] ? String(row[2]).trim() : null;
    const sector = row[3] ? String(row[3]).trim() : 'Other';
    const quantity = row[4] !== undefined && row[4] !== null && typeof row[4] === 'number' ? row[4] : null;
    const marketValLakhs = parseFloat(row[5]);

    if (isNaN(marketValLakhs)) continue;
    if (name && (name.includes('Sub Total') || name.includes('Total') || name.includes('Grand Total'))) {
      continue;
    }

    let finalIsin = isin;
    let assetType = 'EQUITY';

    if (r >= 5 && r <= 44) {
      assetType = 'EQUITY';
    } else if (r >= 51 && r <= 91) {
      assetType = 'EQUITY';
      finalIsin = `DERIV-${name.replace(/[^a-zA-Z0-9]/g, '-').slice(0, 30)}`;
    } else if (r >= 109 && r <= 110) {
      assetType = 'MUTUAL_FUND_UNIT';
    } else if (r >= 113 && r <= 114) {
      assetType = 'CASH_EQUIVALENT';
      finalIsin = 'SYN-TREPS-MKT';
    } else if (r >= 117 && r <= 118) {
      assetType = 'CASH_EQUIVALENT';
      finalIsin = 'SYN-NET-RECEIVABLES';
    }

    if (finalIsin) {
      const weight = (marketValLakhs / totalAumLakhs) * 100;
      positions.push({
        isin: finalIsin,
        name: name || finalIsin,
        sector: sector || 'Other',
        assetType,
        quantity,
        marketValLakhs,
        marketValInr: Math.round(marketValLakhs * 100000 * 100) / 100,
        percentageOfNav: Math.round(weight * 1000) / 1000
      });
    }
  }

  return {
    schemeCode: '154320',
    schemeName: 'Groww Arbitrage Fund',
    isin: 'INF666M01ON8',
    amcId: 41,
    portfolioMonth: new Date('2026-09-30'),
    sourceFile: path.basename(filePath),
    sourceSha256: sha256,
    sheetName: 'IB67',
    totalAumLakhs,
    positions
  };
}

// 6. Parse Tata Corporate Bond Fund (Scheme 149355)
function parseTataCorporateBond() {
  const filePath = 'backend/data/verified-disclosures/71_tata_all_schemes_2024_09.xlsx';
  const sha256 = getSha256(filePath);
  const wb = xlsx.readFile(filePath);
  const ws = wb.Sheets['TCORPBF'];
  const data = xlsx.utils.sheet_to_json(ws, { header: 1 });

  const totalAumLakhs = 224148.19328756;
  const positions = [];

  for (let r = 25; r <= 120; r++) {
    const row = data[r];
    if (!row) continue;
    const name = row[1] ? String(row[1]).trim() : '';
    const rating = row[3] ? String(row[3]).trim() : null;
    const isin = row[4] ? String(row[4]).trim() : null;
    const quantity = row[5] !== undefined && typeof row[5] === 'number' ? row[5] : null;
    const marketValLakhs = parseFloat(row[6]);
    const pct = parseFloat(row[7]);

    if (isNaN(marketValLakhs) || isNaN(pct)) continue;
    if (name.includes('TOTAL') || name.includes('Total') || name === 'NET ASSETS') continue;

    let finalIsin = isin;
    let assetType = 'DEBT';

    if (name === '(C) TREPS') {
      finalIsin = 'SYN-TREPS-MKT';
      assetType = 'CASH_EQUIVALENT';
    } else if (name === 'D) REPO') {
      finalIsin = 'SYN-REPO-MKT';
      assetType = 'CASH_EQUIVALENT';
    } else if (name === 'CASH / NET CURRENT ASSET') {
      finalIsin = 'SYN-NET-RECEIVABLES';
      assetType = 'CASH_EQUIVALENT';
    } else if (name.includes('AIF')) {
      assetType = 'MUTUAL_FUND_UNIT';
    }

    if (finalIsin) {
      positions.push({
        isin: finalIsin,
        name,
        sector: rating || 'Fixed Income',
        assetType,
        quantity,
        marketValLakhs,
        marketValInr: Math.round(marketValLakhs * 100000 * 100) / 100,
        percentageOfNav: Math.round(pct * 1000) / 1000
      });
    }
  }

  return {
    schemeCode: '149355',
    schemeName: 'Tata Corporate Bond Fund',
    isin: 'INF277KA1232',
    amcId: 16,
    portfolioMonth: new Date('2024-09-30'),
    sourceFile: path.basename(filePath),
    sourceSha256: sha256,
    sheetName: 'TCORPBF',
    totalAumLakhs,
    positions
  };
}

function main() {
  const parsers = [
    parseZerodhaLargeMid250,
    parseZerodhaELSS,
    parseZerodhaNifty50ETF,
    parseGrowwMultiAsset,
    parseGrowwArbitrage,
    parseTataCorporateBond
  ];

  console.log('=== WAVE 1 EXTRACTION VERIFICATION ===\n');
  for (const parser of parsers) {
    const res = parser();
    const sumVal = res.positions.reduce((s, p) => s + p.marketValLakhs, 0);
    const sumPct = res.positions.reduce((s, p) => s + p.percentageOfNav, 0);
    console.log(`Scheme: [${res.schemeCode}] ${res.schemeName}`);
    console.log(`  Source: ${res.sourceFile} (${res.sheetName}) | SHA-256: ${res.sourceSha256.slice(0, 16)}...`);
    console.log(`  Positions: ${res.positions.length}`);
    console.log(`  Total Market Val (Lakhs): Calculated=${sumVal.toFixed(2)}, Expected=${res.totalAumLakhs.toFixed(2)}, Delta=${(sumVal - res.totalAumLakhs).toFixed(4)}`);
    console.log(`  Total Weight %: ${sumPct.toFixed(3)}%`);
    console.log(`  Sample 3 holdings:`);
    res.positions.slice(0, 3).forEach(p => console.log(`    - [${p.isin}] ${p.name} (${p.assetType}) ${p.percentageOfNav}% (₹${p.marketValLakhs} L)`));
    console.log('');
  }
}

main();
