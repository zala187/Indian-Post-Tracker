/**
 * PROMPT 7: Controlled Multi-AMC Portfolio Ingestion (Wave 2)
 * Target Database: mf_tracker_task4_isolated ONLY
 * Strict Fail-Closed Safety Protocol
 */

const { PrismaClient } = require('@prisma/client');
const xlsx = require('xlsx');
const fs = require('fs');
const crypto = require('crypto');
const { assertTestDatabase } = require('../src/utils/testDatabaseGuard.cjs');

const TEST_DB_URL = 'postgresql://postgres:7043@localhost:5432/mf_tracker_task4_isolated?schema=public';

// Fail-closed guard assertion
assertTestDatabase(TEST_DB_URL, 'Wave 2 Multi-AMC Ingestion');

const prisma = new PrismaClient({
  datasources: { db: { url: TEST_DB_URL } }
});

function calcSha256(filePath) {
  const buf = fs.readFileSync(filePath);
  return crypto.createHash('sha256').update(buf).digest('hex');
}

// 1. Parsers
function parseBarodaT0ME43() {
  const wb = xlsx.readFile('backend/data/verified-disclosures/69_baroda_bnpparibas_2024_09.xls');
  const rows = xlsx.utils.sheet_to_json(wb.Sheets['T0ME43'], { header: 1 });
  const positions = [];

  positions.push({
    name: String(rows[6][1]).trim(),
    isin: String(rows[6][2]).trim(),
    assetType: 'MUTUAL_FUND_UNIT',
    qty: parseFloat(rows[6][4]),
    marketValueInInr: Math.round(parseFloat(rows[6][5]) * 100000 * 100) / 100,
    percentageOfNav: Math.round(parseFloat(rows[6][6]) * 100 * 1000) / 1000
  });

  positions.push({
    name: String(rows[7][1]).trim(),
    isin: String(rows[7][2]).trim(),
    assetType: 'MUTUAL_FUND_UNIT',
    qty: parseFloat(rows[7][4]),
    marketValueInInr: Math.round(parseFloat(rows[7][5]) * 100000 * 100) / 100,
    percentageOfNav: Math.round(parseFloat(rows[7][6]) * 100 * 1000) / 1000
  });

  positions.push({
    name: 'Clearing Corporation of India Ltd (TREPS)',
    isin: 'SYN-TREPS-MKT',
    assetType: 'CASH_EQUIVALENT',
    qty: 0,
    marketValueInInr: Math.round(parseFloat(rows[11][5]) * 100000 * 100) / 100,
    percentageOfNav: Math.round(parseFloat(rows[11][6]) * 100 * 1000) / 1000
  });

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

  positions.push({
    name: String(rows[6][1]).trim(),
    isin: String(rows[6][2]).trim(),
    assetType: 'MUTUAL_FUND_UNIT',
    qty: parseFloat(rows[6][4]),
    marketValueInInr: Math.round(parseFloat(rows[6][5]) * 100000 * 100) / 100,
    percentageOfNav: Math.round(parseFloat(rows[6][6]) * 100 * 1000) / 1000
  });

  positions.push({
    name: String(rows[9][1]).trim(),
    isin: String(rows[9][2]).trim(),
    assetType: 'MUTUAL_FUND_UNIT',
    qty: parseFloat(rows[9][4]),
    marketValueInInr: Math.round(parseFloat(rows[9][5]) * 100000 * 100) / 100,
    percentageOfNav: Math.round(parseFloat(rows[9][6]) * 100 * 1000) / 1000
  });

  positions.push({
    name: String(rows[10][1]).trim(),
    isin: String(rows[10][2]).trim(),
    assetType: 'MUTUAL_FUND_UNIT',
    qty: parseFloat(rows[10][4]),
    marketValueInInr: Math.round(parseFloat(rows[10][5]) * 100000 * 100) / 100,
    percentageOfNav: Math.round(parseFloat(rows[10][6]) * 100 * 1000) / 1000
  });

  positions.push({
    name: String(rows[11][1]).trim(),
    isin: String(rows[11][2]).trim(),
    assetType: 'MUTUAL_FUND_UNIT',
    qty: parseFloat(rows[11][4]),
    marketValueInInr: Math.round(parseFloat(rows[11][5]) * 100000 * 100) / 100,
    percentageOfNav: Math.round(parseFloat(rows[11][6]) * 100 * 1000) / 1000
  });

  positions.push({
    name: 'Clearing Corporation of India Ltd (TREPS)',
    isin: 'SYN-TREPS-MKT',
    assetType: 'CASH_EQUIVALENT',
    qty: 0,
    marketValueInInr: Math.round(parseFloat(rows[15][5]) * 100000 * 100) / 100,
    percentageOfNav: Math.round(parseFloat(rows[15][6]) * 100 * 1000) / 1000
  });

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

// 2. Main Execution
async function main() {
  console.log('=== STARTING CONTROLLED MULTI-AMC PORTFOLIO INGESTION (WAVE 2) ===\n');

  // Verify DB Identity
  const dbRes = await prisma.$queryRawUnsafe('SELECT current_database();');
  const dbName = dbRes[0].current_database;
  console.log(`Verified Connected Database: ${dbName}`);
  if (dbName !== 'mf_tracker_task4_isolated') {
    throw new Error(`CRITICAL ABORT: Connected to ${dbName}, not mf_tracker_task4_isolated!`);
  }

  const plans = [
    {
      amcName: 'Baroda BNP Paribas Mutual Fund',
      amcId: 34,
      schemeCode: '153536',
      fundId: 7841,
      schemeName: 'Baroda BNP Paribas Income Plus Arbitrage Active Fund of Funds',
      filePath: 'backend/data/verified-disclosures/69_baroda_bnpparibas_2024_09.xls',
      sheetName: 'T0ME43',
      portfolioMonth: '2026-09-30',
      nav: 10.7848,
      parserFn: parseBarodaT0ME43
    },
    {
      amcName: 'Baroda BNP Paribas Mutual Fund',
      amcId: 34,
      schemeCode: '153552',
      fundId: 3928,
      schemeName: 'Baroda BNP Paribas Multi Asset Active Fund of Funds',
      filePath: 'backend/data/verified-disclosures/69_baroda_bnpparibas_2024_09.xls',
      sheetName: 'T0ME44',
      portfolioMonth: '2026-09-30',
      nav: 11.3134,
      parserFn: parseBarodaT0ME44
    },
    {
      amcName: 'Baroda BNP Paribas Mutual Fund',
      amcId: 34,
      schemeCode: '153171',
      fundId: 9577,
      schemeName: "Baroda BNP Paribas Children's Fund",
      filePath: 'backend/data/verified-disclosures/69_baroda_bnpparibas_2024_09.xls',
      sheetName: 'T0ME41',
      portfolioMonth: '2026-09-30',
      nav: 11.0197,
      parserFn: parseBarodaT0ME41
    },
    {
      amcName: 'SBI Funds Management Limited',
      amcId: 4,
      schemeCode: '119834',
      fundId: 1653,
      schemeName: 'SBI Focused Fund',
      filePath: 'backend/data/verified-disclosures/sbi-focused-fund-monthly-portfolio---september-2026.xlsx',
      sheetName: 'SFEF',
      portfolioMonth: '2026-09-30',
      nav: 106.8664,
      parserFn: parseSbiSfef
    },
    {
      amcName: 'Tata Mutual Fund',
      amcId: 16,
      schemeCode: '149361',
      fundId: 134,
      schemeName: 'Tata Corporate Bond Fund',
      filePath: 'backend/data/evidence-closure-task25g/tata_all_schemes_2026_10.xlsx',
      sheetName: 'TCORPBF',
      portfolioMonth: '2026-10-31',
      nav: 13.4048,
      parserFn: parseTataTCORPBF
    }
  ];

  let totalNewHoldings = 0;
  let totalNewSecurities = 0;

  for (const plan of plans) {
    const startTime = Date.now();
    const hash = calcSha256(plan.filePath);
    console.log(`\n--------------------------------------------------------------------------------`);
    console.log(`Ingesting Scheme: [${plan.fundId}] ${plan.schemeCode} — ${plan.schemeName}`);
    console.log(`AMC: ${plan.amcName} (ID: ${plan.amcId})`);
    console.log(`Source: ${plan.filePath}::${plan.sheetName} (SHA-256: ${hash})`);
    console.log(`Month: ${plan.portfolioMonth} | NAV: ${plan.nav}`);

    const positions = plan.parserFn();
    const totalValCr = positions.reduce((acc, p) => acc + (p.marketValueInInr / 10000000), 0);
    const totalWt = positions.reduce((acc, p) => acc + p.percentageOfNav, 0);

    console.log(`Extracted: ${positions.length} positions, ₹${totalValCr.toFixed(4)} Cr, Weight: ${totalWt.toFixed(4)}%`);

    // Ensure all securities exist
    const securityMap = new Map();
    for (const pos of positions) {
      let sec = await prisma.security.findUnique({ where: { isin: pos.isin } });
      if (!sec) {
        sec = await prisma.security.create({
          data: {
            isin: pos.isin,
            name: pos.name,
            assetType: pos.assetType
          }
        });
        totalNewSecurities++;
        console.log(`  + Created Security: [${sec.id}] ${sec.isin} — ${sec.name}`);
      }
      securityMap.set(pos.isin, sec.id);
    }

    // Insert holdings in transaction
    const dateObj = new Date(plan.portfolioMonth);

    await prisma.$transaction(async (tx) => {
      // 1. Delete existing holdings for this specific fund + month if any (idempotent retry guard)
      await tx.fundHolding.deleteMany({
        where: {
          mutualFundId: plan.fundId,
          portfolioMonth: dateObj
        }
      });

      // 2. Insert new holdings
      for (const pos of positions) {
        await tx.fundHolding.create({
          data: {
            mutualFundId: plan.fundId,
            securityId: securityMap.get(pos.isin),
            portfolioMonth: dateObj,
            quantity: pos.qty !== null ? pos.qty : 0,
            marketValueInInr: pos.marketValueInInr,
            percentageOfNav: pos.percentageOfNav
          }
        });
      }

      // 3. Update master fund
      await tx.mutualFund.update({
        where: { id: plan.fundId },
        data: {
          portfolioStatus: 'PORTFOLIO_VERIFIED',
          aumCrores: Math.round(totalValCr * 100) / 100,
          latestNav: plan.nav,
          navDate: dateObj
        }
      });

      // 4. Create batch sync log
      const execTime = Date.now() - startTime;
      await tx.batchSyncLog.create({
        data: {
          mutualFundId: plan.fundId,
          portfolioMonth: dateObj,
          syncType: 'MONTHLY_HOLDINGS',
          recordsProcessed: positions.length,
          status: 'SUCCESS',
          source: `${plan.filePath.split('/').pop()}::${plan.sheetName} (SHA256: ${hash.substring(0, 16)})`,
          executionTimeMs: execTime
        }
      });
    });

    totalNewHoldings += positions.length;
    console.log(`Successfully ingested and logged ${positions.length} holdings for Fund ${plan.fundId}!`);
  }

  console.log(`\n================================================================================`);
  console.log(`WAVE 2 INGESTION COMPLETE!`);
  console.log(`Total Schemes Promoted: ${plans.length}`);
  console.log(`Total Holdings Ingested: ${totalNewHoldings}`);
  console.log(`Total New Securities Created: ${totalNewSecurities}`);

  await prisma.$disconnect();
}

main().catch(err => {
  console.error('INGESTION ERROR:', err);
  process.exit(1);
});
