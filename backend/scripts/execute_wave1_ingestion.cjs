/**
 * Wave 1 Controlled Multi-AMC Portfolio Ingestion Script
 * Target: mf_tracker_task4_isolated ONLY
 * Production-Safe Test Guard Enforced
 */

const { PrismaClient } = require('@prisma/client');
const xlsx = require('xlsx');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { assertTestDatabase } = require('../src/utils/testDatabaseGuard.cjs');

const TEST_DB_URL = process.env.TEST_DATABASE_URL || 'postgresql://postgres:7043@localhost:5432/mf_tracker_task4_isolated?schema=public';

// Fail-closed verification
assertTestDatabase(TEST_DB_URL, 'Wave 1 Ingestion');

const prisma = new PrismaClient({
  datasources: {
    db: {
      url: TEST_DB_URL
    }
  }
});

function getSha256(filePath) {
  const fileBuffer = fs.readFileSync(filePath);
  return crypto.createHash('sha256').update(fileBuffer).digest('hex');
}

// 1. Zerodha LargeMidcap 250 (152156)
function parseZerodhaLargeMid250() {
  const filePath = 'backend/data/verified-disclosures/49_zerodha_largemid250_2026_10.xlsx';
  const sha256 = getSha256(filePath);
  const wb = xlsx.readFile(filePath);
  const ws = wb.Sheets['ZN250'];
  const data = xlsx.utils.sheet_to_json(ws, { header: 1 });
  const totalAumLakhs = 159371.545835;
  const positions = [];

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

  // Row 293: REIT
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

// 2. Zerodha ELSS (152157)
function parseZerodhaELSS() {
  const filePath = 'backend/data/verified-disclosures/49_zerodha_elss_2026_10.xlsx';
  const sha256 = getSha256(filePath);
  const wb = xlsx.readFile(filePath);
  const ws = wb.Sheets['ZELSS'];
  const data = xlsx.utils.sheet_to_json(ws, { header: 1 });
  const totalAumLakhs = 27950.1784554;
  const positions = [];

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

  // Row 293: REIT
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

// 3. Zerodha Nifty 50 ETF (153905)
function parseZerodhaNifty50ETF() {
  const filePath = 'backend/data/verified-disclosures/49_zerodha_nifty50etf_2026_10.xlsx';
  const sha256 = getSha256(filePath);
  const wb = xlsx.readFile(filePath);
  const ws = wb.Sheets['ZEN50'];
  const data = xlsx.utils.sheet_to_json(ws, { header: 1 });
  const totalAumLakhs = 7622.467779;
  const positions = [];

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

// 4. Groww Multi Asset Allocation Fund (153821)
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

// 5. Groww Arbitrage Fund (154320)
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

// 6. Tata Corporate Bond Fund (149355)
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

async function executeWave1() {
  console.log('================================================================');
  console.log('🚀 COMMENCING WAVE 1 INGESTION INTO TEST DATABASE');
  console.log(`Database Target: ${TEST_DB_URL.replace(/:[^:]*@/, ':***@')}`);
  console.log('================================================================\n');

  // 1. Capture Pre-Ingestion Baseline
  const preHoldings = await prisma.fundHolding.count();
  const preVerified = await prisma.mutualFund.count({ where: { portfolioStatus: 'PORTFOLIO_VERIFIED' } });
  const preSecurities = await prisma.security.count();
  const preSyncLogs = await prisma.batchSyncLog.count();

  console.log('PRE-INGESTION BASELINE:');
  console.log(`  Holdings: ${preHoldings}`);
  console.log(`  Verified Funds: ${preVerified}`);
  console.log(`  Securities: ${preSecurities}`);
  console.log(`  Sync Logs: ${preSyncLogs}\n`);

  const schemesToIngest = [
    parseZerodhaLargeMid250(),
    parseZerodhaELSS(),
    parseZerodhaNifty50ETF(),
    parseGrowwMultiAsset(),
    parseGrowwArbitrage(),
    parseTataCorporateBond()
  ];

  let totalPositionsIngested = 0;
  let totalFundsUpdated = 0;

  for (const scheme of schemesToIngest) {
    const startTime = Date.now();
    console.log(`----------------------------------------------------------------`);
    console.log(`Ingesting Scheme: [${scheme.schemeCode}] ${scheme.schemeName}`);
    console.log(`  AMC ID: ${scheme.amcId} | Portfolio Month: ${scheme.portfolioMonth.toISOString().slice(0, 10)}`);
    console.log(`  Positions: ${scheme.positions.length} | Source: ${scheme.sourceFile} (${scheme.sheetName})`);

    // Verify fund exists in database
    const dbFund = await prisma.mutualFund.findUnique({
      where: { schemeCode: scheme.schemeCode }
    });

    if (!dbFund) {
      throw new Error(`Fund with scheme code ${scheme.schemeCode} not found in database!`);
    }

    // Ingest positions in a transaction
    await prisma.$transaction(async (tx) => {
      // 1. Ensure all securities exist
      for (const pos of scheme.positions) {
        await tx.security.upsert({
          where: { isin: pos.isin },
          update: {
            name: pos.name,
            sector: pos.sector,
            assetType: pos.assetType
          },
          create: {
            isin: pos.isin,
            name: pos.name,
            sector: pos.sector,
            assetType: pos.assetType
          }
        });
      }

      // 2. Fetch security records for IDs
      const isins = scheme.positions.map(p => p.isin);
      const dbSecurities = await tx.security.findMany({
        where: { isin: { in: isins } }
      });
      const secMap = new Map(dbSecurities.map(s => [s.isin, s.id]));

      // 3. Clear existing holdings for this fund and month (idempotency guard)
      await tx.fundHolding.deleteMany({
        where: {
          mutualFundId: dbFund.id,
          portfolioMonth: scheme.portfolioMonth
        }
      });

      // 4. Create holdings
      const holdingsData = scheme.positions.map(pos => ({
        mutualFundId: dbFund.id,
        securityId: secMap.get(pos.isin),
        portfolioMonth: scheme.portfolioMonth,
        quantity: pos.quantity !== null ? pos.quantity : null,
        marketValueInInr: pos.marketValInr,
        percentageOfNav: pos.percentageOfNav
      }));

      await tx.fundHolding.createMany({
        data: holdingsData
      });

      // 5. Update MutualFund status & AUM
      const aumCrores = Math.round((scheme.totalAumLakhs / 100) * 100) / 100;
      await tx.mutualFund.update({
        where: { id: dbFund.id },
        data: {
          portfolioStatus: 'PORTFOLIO_VERIFIED',
          aumCrores,
          updatedAt: new Date()
        }
      });

      // 6. Insert BatchSyncLog
      const execTime = Date.now() - startTime;
      await tx.batchSyncLog.create({
        data: {
          mutualFundId: dbFund.id,
          portfolioMonth: scheme.portfolioMonth,
          syncType: 'MONTHLY_HOLDINGS',
          status: 'SUCCESS',
          recordsProcessed: scheme.positions.length,
          source: `${scheme.sourceFile}::${scheme.sheetName} (SHA256: ${scheme.sourceSha256.slice(0, 16)})`,
          executionTimeMs: execTime,
          startedAt: new Date(startTime),
          completedAt: new Date()
        }
      });
    });

    totalPositionsIngested += scheme.positions.length;
    totalFundsUpdated += 1;
    console.log(`  ✓ Successfully ingested ${scheme.positions.length} holdings in ${Date.now() - startTime}ms`);
  }

  // Post-Ingestion Verification
  const postHoldings = await prisma.fundHolding.count();
  const postVerified = await prisma.mutualFund.count({ where: { portfolioStatus: 'PORTFOLIO_VERIFIED' } });
  const postSecurities = await prisma.security.count();
  const postSyncLogs = await prisma.batchSyncLog.count();

  console.log('\n================================================================');
  console.log('✅ WAVE 1 INGESTION COMPLETE');
  console.log('================================================================');
  console.log('POST-INGESTION METRICS:');
  console.log(`  Holdings: ${postHoldings} (+${postHoldings - preHoldings})`);
  console.log(`  Verified Funds: ${postVerified} (+${postVerified - preVerified})`);
  console.log(`  Securities: ${postSecurities} (+${postSecurities - preSecurities})`);
  console.log(`  Sync Logs: ${postSyncLogs} (+${postSyncLogs - preSyncLogs})`);
  console.log(`  Total Positions Ingested: ${totalPositionsIngested}`);
  console.log(`  Total Funds Promoted: ${totalFundsUpdated}`);
  console.log('================================================================\n');

  await prisma.$disconnect();
}

executeWave1().catch(async (e) => {
  console.error('FATAL ERROR DURING WAVE 1 INGESTION:', e);
  await prisma.$disconnect();
  process.exit(1);
});
