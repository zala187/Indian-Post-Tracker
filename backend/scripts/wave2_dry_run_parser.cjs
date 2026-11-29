const xlsx = require('xlsx');
const fs = require('fs');
const crypto = require('crypto');
const { PrismaClient } = require('@prisma/client');

const TEST_DB_URL = 'postgresql://postgres:7043@localhost:5432/mf_tracker_task4_isolated?schema=public';
const prisma = new PrismaClient({ datasources: { db: { url: TEST_DB_URL } } });

function calcSha256(filePath) {
  const buf = fs.readFileSync(filePath);
  return crypto.createHash('sha256').update(buf).digest('hex');
}

async function dryRunWave2() {
  console.log('=== WAVE 2 DRY-RUN PARSER & VALIDATION ===\n');

  const plans = [
    {
      amc: 'Baroda BNP Paribas',
      schemeCode: '153536',
      fundId: 7841,
      schemeName: 'Baroda BNP Paribas Income Plus Arbitrage Active Fund of Funds',
      planType: 'Direct',
      optionType: 'Growth',
      filePath: 'backend/data/verified-disclosures/69_baroda_bnpparibas_2024_09.xls',
      sheetName: 'T0ME43',
      portfolioMonth: '2026-09-30',
      expectedNav: 10.7848
    },
    {
      amc: 'Baroda BNP Paribas',
      schemeCode: '153552',
      fundId: 3928,
      schemeName: 'Baroda BNP Paribas Multi Asset Active Fund of Funds',
      planType: 'Direct',
      optionType: 'Growth',
      filePath: 'backend/data/verified-disclosures/69_baroda_bnpparibas_2024_09.xls',
      sheetName: 'T0ME44',
      portfolioMonth: '2026-09-30',
      expectedNav: 11.3134
    },
    {
      amc: 'Baroda BNP Paribas',
      schemeCode: '153171',
      fundId: 9577,
      schemeName: "Baroda BNP Paribas Children's Fund",
      planType: 'Direct',
      optionType: 'Growth',
      filePath: 'backend/data/verified-disclosures/69_baroda_bnpparibas_2024_09.xls',
      sheetName: 'T0ME41',
      portfolioMonth: '2026-09-30',
      expectedNav: null // Let's check sheet for NAV
    },
    {
      amc: 'SBI Funds Management',
      schemeCode: '119834',
      fundId: 1653,
      schemeName: 'SBI Focused Fund',
      planType: 'Direct',
      optionType: 'IDCW',
      filePath: 'backend/data/verified-disclosures/sbi-focused-fund-monthly-portfolio---september-2026.xlsx',
      sheetName: 'SFEF',
      portfolioMonth: '2026-09-30',
      expectedNav: 106.8664
    },
    {
      amc: 'Tata Mutual Fund',
      schemeCode: '149361',
      fundId: 134,
      schemeName: 'Tata Corporate Bond Fund',
      planType: 'Direct',
      optionType: 'Growth',
      filePath: 'backend/data/evidence-closure-task25g/tata_all_schemes_2026_10.xlsx',
      sheetName: 'TCORPBF',
      portfolioMonth: '2026-10-31',
      expectedNav: 13.4048
    }
  ];

  for (const p of plans) {
    const hash = calcSha256(p.filePath);
    console.log(`--------------------------------------------------------------------------------`);
    console.log(`Scheme: [${p.fundId}] ${p.schemeCode} — ${p.schemeName} (${p.planType} ${p.optionType})`);
    console.log(`Source File: ${p.filePath} (SHA-256: ${hash})`);
    console.log(`Sheet: ${p.sheetName} | Month: ${p.portfolioMonth}`);

    // Verify fund exists in DB
    const fund = await prisma.mutualFund.findUnique({
      where: { id: p.fundId },
      include: { amc: true }
    });
    if (!fund) {
      console.error(`ERROR: Fund ID ${p.fundId} not found in DB!`);
      continue;
    }
    console.log(`DB Fund Found: "${fund.schemeName}" (Code: ${fund.schemeCode}, AMC: ${fund.amc.name}, Status: ${fund.portfolioStatus})`);

    const wb = xlsx.readFile(p.filePath);
    const ws = wb.Sheets[p.sheetName];
    if (!ws) {
      console.error(`ERROR: Sheet ${p.sheetName} not found in workbook!`);
      continue;
    }
    const rows = xlsx.utils.sheet_to_json(ws, { header: 1 });

    // Parse positions based on AMC format
    let positions = [];
    if (p.sheetName === 'T0ME43') {
      // Baroda Income Plus Arbitrage Active FOF
      // Row 6: Corporate Bond DR GR
      // Row 7: Arbitrage Fund DR GR
      // Row 11: Repo/TREPS
      // Row 14: Net Receivables
      positions.push({
        name: String(rows[6][1]).trim(),
        isin: String(rows[6][2]).trim(),
        assetType: 'MUTUAL_FUND_UNIT',
        qty: rows[6][4],
        marketValueInInr: Math.round(parseFloat(rows[6][5]) * 100000 * 100) / 100, // Lakhs to INR
        percentageOfNav: Math.round(parseFloat(rows[6][6]) * 100 * 1000) / 1000 // fraction to %
      });
      positions.push({
        name: String(rows[7][1]).trim(),
        isin: String(rows[7][2]).trim(),
        assetType: 'MUTUAL_FUND_UNIT',
        qty: rows[7][4],
        marketValueInInr: Math.round(parseFloat(rows[7][5]) * 100000 * 100) / 100,
        percentageOfNav: Math.round(parseFloat(rows[7][6]) * 100 * 1000) / 1000
      });
      positions.push({
        name: 'Clearing Corporation of India Ltd (TREPS)',
        isin: 'SYN-TREPS-MKT',
        assetType: 'CASH_EQUIVALENT',
        qty: 0,
        marketValueInInr: Math.round(parseFloat(rows[11][3]) * 100000 * 100) / 100,
        percentageOfNav: Math.round(parseFloat(rows[11][4]) * 100 * 1000) / 1000
      });
      positions.push({
        name: 'Net Receivables / (Payables)',
        isin: 'SYN-NET-RECEIVABLES',
        assetType: 'CASH_EQUIVALENT',
        qty: 0,
        marketValueInInr: Math.round(parseFloat(rows[14][1]) * 100000 * 100) / 100,
        percentageOfNav: Math.round(parseFloat(rows[14][2]) * 100 * 1000) / 1000
      });
    } else if (p.sheetName === 'T0ME44') {
      // Baroda Multi Asset Active FOF
      // Row 6: Gold ETF
      // Row 9: Short Term Fund
      // Row 10: Large Cap Fund
      // Row 11: Dynamic Term Fund
      // Row 15: Repo/TREPS
      // Row 18: Net Receivables
      positions.push({
        name: String(rows[6][1]).trim(),
        isin: String(rows[6][2]).trim(),
        assetType: 'MUTUAL_FUND_UNIT',
        qty: rows[6][4],
        marketValueInInr: Math.round(parseFloat(rows[6][5]) * 100000 * 100) / 100,
        percentageOfNav: Math.round(parseFloat(rows[6][6]) * 100 * 1000) / 1000
      });
      positions.push({
        name: String(rows[9][1]).trim(),
        isin: String(rows[9][2]).trim(),
        assetType: 'MUTUAL_FUND_UNIT',
        qty: rows[9][4],
        marketValueInInr: Math.round(parseFloat(rows[9][5]) * 100000 * 100) / 100,
        percentageOfNav: Math.round(parseFloat(rows[9][6]) * 100 * 1000) / 1000
      });
      positions.push({
        name: String(rows[10][1]).trim(),
        isin: String(rows[10][2]).trim(),
        assetType: 'MUTUAL_FUND_UNIT',
        qty: rows[10][4],
        marketValueInInr: Math.round(parseFloat(rows[10][5]) * 100000 * 100) / 100,
        percentageOfNav: Math.round(parseFloat(rows[10][6]) * 100 * 1000) / 1000
      });
      positions.push({
        name: String(rows[11][1]).trim(),
        isin: String(rows[11][2]).trim(),
        assetType: 'MUTUAL_FUND_UNIT',
        qty: rows[11][4],
        marketValueInInr: Math.round(parseFloat(rows[11][5]) * 100000 * 100) / 100,
        percentageOfNav: Math.round(parseFloat(rows[11][6]) * 100 * 1000) / 1000
      });
      positions.push({
        name: 'Clearing Corporation of India Ltd (TREPS)',
        isin: 'SYN-TREPS-MKT',
        assetType: 'CASH_EQUIVALENT',
        qty: 0,
        marketValueInInr: Math.round(parseFloat(rows[15][3]) * 100000 * 100) / 100,
        percentageOfNav: Math.round(parseFloat(rows[15][4]) * 100 * 1000) / 1000
      });
      positions.push({
        name: 'Net Receivables / (Payables)',
        isin: 'SYN-NET-RECEIVABLES',
        assetType: 'CASH_EQUIVALENT',
        qty: 0,
        marketValueInInr: Math.round(parseFloat(rows[18][1]) * 100000 * 100) / 100,
        percentageOfNav: Math.round(parseFloat(rows[18][2]) * 100 * 1000) / 1000
      });
    } else if (p.sheetName === 'T0ME41') {
      // Baroda Children's Fund
      // Rows 6 to 66: Equities
      // Row 73: G-Sec
      // Row 79: Repo/TREPS
      // Row 84: Net Receivables
      for (let r = 6; r <= 66; r++) {
        const row = rows[r];
        if (!row || !row[2]) continue;
        positions.push({
          name: String(row[1]).trim(),
          isin: String(row[2]).trim(),
          assetType: 'EQUITY',
          qty: row[4],
          marketValueInInr: Math.round(parseFloat(row[5]) * 100000 * 100) / 100,
          percentageOfNav: Math.round(parseFloat(row[6]) * 100 * 1000) / 1000
        });
      }
      // G-Sec row 73
      positions.push({
        name: String(rows[73][1]).trim(),
        isin: String(rows[73][2]).trim(),
        assetType: 'DEBT',
        qty: rows[73][4],
        marketValueInInr: Math.round(parseFloat(rows[73][5]) * 100000 * 100) / 100,
        percentageOfNav: Math.round(parseFloat(rows[73][6]) * 100 * 1000) / 1000
      });
      // TREPS row 79
      positions.push({
        name: 'Clearing Corporation of India Ltd (TREPS)',
        isin: 'SYN-TREPS-MKT',
        assetType: 'CASH_EQUIVALENT',
        qty: 0,
        marketValueInInr: Math.round(parseFloat(rows[79][3]) * 100000 * 100) / 100,
        percentageOfNav: Math.round(parseFloat(rows[79][4]) * 100 * 1000) / 1000
      });
      // Net receivables row 84
      positions.push({
        name: 'Net Receivables / (Payables)',
        isin: 'SYN-NET-RECEIVABLES',
        assetType: 'CASH_EQUIVALENT',
        qty: 0,
        marketValueInInr: Math.round(parseFloat(rows[84][1]) * 100000 * 100) / 100,
        percentageOfNav: Math.round(parseFloat(rows[84][2]) * 100 * 1000) / 1000
      });
    } else if (p.sheetName === 'SFEF') {
      // SBI Focused Fund
      // Let's inspect all rows of SFEF
      for (let r = 9; r <= 89; r++) {
        const row = rows[r];
        if (!row || !row[0]) continue;
        const name = String(row[0]).trim();
        const isin = row[1] ? String(row[1]).trim() : null;
        const qty = typeof row[3] === 'number' ? row[3] : 0;
        const mktValLakhs = parseFloat(row[4]);
        const pctNav = parseFloat(row[5]);

        if (name === 'Total' || name.startsWith('a)') || name.startsWith('b)') || name.startsWith('EQUITY') || name.startsWith('Foreign') || name.startsWith('MUTUAL')) continue;

        if (isin && isin.startsWith('IN')) {
          positions.push({
            name,
            isin,
            assetType: isin.startsWith('INF') ? 'MUTUAL_FUND_UNIT' : 'EQUITY',
            qty,
            marketValueInInr: Math.round(mktValLakhs * 100000 * 100) / 100,
            percentageOfNav: Math.round(pctNav * 1000) / 1000
          });
        } else if (name.includes('TREPS')) {
          positions.push({
            name: 'TREPS / Reverse Repo',
            isin: 'SYN-TREPS-MKT',
            assetType: 'CASH_EQUIVALENT',
            qty: 0,
            marketValueInInr: Math.round(mktValLakhs * 100000 * 100) / 100,
            percentageOfNav: Math.round(pctNav * 1000) / 1000
          });
        } else if (name.includes('Net Current Assets')) {
          positions.push({
            name: 'Net Current Assets / (Liabilities)',
            isin: 'SYN-NET-RECEIVABLES',
            assetType: 'CASH_EQUIVALENT',
            qty: 0,
            marketValueInInr: Math.round(mktValLakhs * 100000 * 100) / 100,
            percentageOfNav: Math.round(pctNav * 1000) / 1000
          });
        }
      }
    } else if (p.sheetName === 'TCORPBF') {
      // Tata Corporate Bond Fund (same as audited in Prompt 6C)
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

        if (isin && isin.startsWith('IN')) {
          positions.push({
            name,
            isin,
            assetType: isin.startsWith('INF') ? 'MUTUAL_FUND_UNIT' : 'DEBT',
            qty,
            marketValueInInr: Math.round(mktValLakhs * 100000 * 100) / 100,
            percentageOfNav: Math.round(pctNav * 1000) / 1000
          });
        } else if (name.includes('TREPS')) {
          positions.push({
            name: 'TREPS (Triparty Repo)',
            isin: 'SYN-TREPS-MKT',
            assetType: 'CASH_EQUIVALENT',
            qty: 0,
            marketValueInInr: Math.round(mktValLakhs * 100000 * 100) / 100,
            percentageOfNav: Math.round(pctNav * 1000) / 1000
          });
        } else if (name.includes('Repo') || name.includes('REPO')) {
          positions.push({
            name: 'Repo (Clearing Corporation of India Ltd)',
            isin: 'SYN-REPO-MKT',
            assetType: 'CASH_EQUIVALENT',
            qty: 0,
            marketValueInInr: Math.round(mktValLakhs * 100000 * 100) / 100,
            percentageOfNav: Math.round(pctNav * 1000) / 1000
          });
        }
      }
      // Row 114: Net Current Assets
      const row114 = rows[114];
      if (row114) {
        const mktValLakhs = parseFloat(row114[6]);
        const pctNav = parseFloat(row114[7]);
        positions.push({
          name: 'Net Receivables / (Payables) & Cash Margin',
          isin: 'SYN-NET-RECEIVABLES',
          assetType: 'CASH_EQUIVALENT',
          qty: 0,
          marketValueInInr: Math.round(mktValLakhs * 100000 * 100) / 100,
          percentageOfNav: Math.round(pctNav * 1000) / 1000
        });
      }
    }

    const totalValCr = positions.reduce((acc, p) => acc + (p.marketValueInInr / 10000000), 0);
    const totalWt = positions.reduce((acc, p) => acc + p.percentageOfNav, 0);

    console.log(`Parsed Positions: ${positions.length}`);
    console.log(`Total Value: ₹${totalValCr.toFixed(4)} Crores`);
    console.log(`Total Weight: ${totalWt.toFixed(4)}%`);
    console.log(`Sample first 2 positions:`, positions.slice(0, 2));
    console.log(`Sample last 2 positions:`, positions.slice(-2));
  }

  await prisma.$disconnect();
}

dryRunWave2().catch(console.error);
