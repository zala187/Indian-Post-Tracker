const { PrismaClient } = require('@prisma/client');
const path = require('path');
const fs = require('fs');
const xlsx = require('xlsx');

const prisma = new PrismaClient({
  datasources: {
    db: {
      url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker_v2?schema=public'
    }
  }
});

const disclosuresDir = path.resolve(__dirname, '../data/verified-disclosures');

// Load NSE Ticker Master for automatic authentic ticker resolution
const equityCsvPath = path.resolve(__dirname, '../data/EQUITY_L.csv');
const tickerMap = new Map();
if (fs.existsSync(equityCsvPath)) {
  const content = fs.readFileSync(equityCsvPath, 'utf8');
  const lines = content.split('\n');
  for (const line of lines.slice(1)) {
    const parts = line.split(',');
    if (parts.length >= 7) {
      const symbol = parts[0].trim();
      const isin = parts[6].trim();
      if (isin && symbol) {
        tickerMap.set(isin, symbol);
      }
    }
  }
}
console.log(`Loaded ${tickerMap.size} exchange tickers from EQUITY_L.csv`);

// Import excelParser dynamically
async function getParser() {
  const m = await import('../src/scraper/excelParser.js');
  return m.parseDisclosureWorkbook;
}

// Validation function for ISO 6166
function isIso6166Compliant(isin) {
  if (!isin || typeof isin !== 'string' || isin.length !== 12) return false;
  if (!/^[A-Z]{2}[A-Z0-9]{9}[0-9]$/.test(isin)) return false;

  const base11 = isin.slice(0, 11);
  const actualCheckDigit = parseInt(isin[11], 10);

  let numStr = '';
  for (let i = 0; i < base11.length; i++) {
    const c = base11.charCodeAt(i);
    if (c >= 65 && c <= 90) {
      numStr += (c - 55).toString();
    } else {
      numStr += base11[i];
    }
  }

  let sum = 0;
  for (let i = numStr.length - 1, step = 0; i >= 0; i--, step++) {
    let d = parseInt(numStr[i], 10);
    const mult = (step % 2 === 0) ? 2 : 1;
    let prod = d * mult;
    if (prod > 9) prod = Math.floor(prod / 10) + (prod % 10);
    sum += prod;
  }

  const rem = sum % 10;
  const expectedCheckDigit = rem === 0 ? 0 : 10 - rem;
  return expectedCheckDigit === actualCheckDigit;
}

const FUNDS_TO_IMPORT_OR_RESYNC = [
  // --- 5 Previously imported funds to re-sync with full money market / weight fix ---
  {
    type: 'RESYNC',
    schemeCode: '150387',
    amcCode: 'baroda-bnp-paribas-mf',
    amcName: 'Baroda BNP Paribas Asset Management India Pvt. Ltd.',
    schemeName: 'Baroda BNP Paribas Flexi Cap Fund',
    file: '69_baroda_bnpparibas_2024_09.xls',
    sheet: 'T0ME25',
    month: '2026-09-30',
    aumCrores: 1185.4052,
    officialUrl: 'https://www.barodabnpparibasmf.com/downloads/monthly-portfolio-disclosures'
  },
  {
    type: 'RESYNC',
    schemeCode: '150264',
    amcCode: 'baroda-bnp-paribas-mf',
    amcName: 'Baroda BNP Paribas Asset Management India Pvt. Ltd.',
    schemeName: 'Baroda BNP Paribas Focused Fund',
    file: '69_baroda_bnpparibas_2024_09.xls',
    sheet: 'T0ME20',
    month: '2026-09-30',
    aumCrores: 520.4071,
    officialUrl: 'https://www.barodabnpparibasmf.com/downloads/monthly-portfolio-disclosures'
  },
  {
    type: 'RESYNC',
    schemeCode: '150187',
    amcCode: 'baroda-bnp-paribas-mf',
    amcName: 'Baroda BNP Paribas Asset Management India Pvt. Ltd.',
    schemeName: 'BARODA BNP PARIBAS LARGE CAP FUND',
    file: '69_baroda_bnpparibas_2024_09.xls',
    sheet: 'T0ME04',
    month: '2026-09-30',
    aumCrores: 2465.1933,
    officialUrl: 'https://www.barodabnpparibasmf.com/downloads/monthly-portfolio-disclosures'
  },
  {
    type: 'RESYNC',
    schemeCode: '118668',
    amcCode: 'nippon-mf',
    amcName: 'Nippon Life India Asset Management Limited',
    schemeName: 'Nippon India Growth Mid Cap Fund',
    file: 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls',
    sheet: 'GF',
    month: '2026-09-30',
    aumCrores: 50176.0139,
    officialUrl: 'https://mf.nipponindia.im/InvestorServices/Pages/Monthly-Portfolio-Disclosures.aspx'
  },
  {
    type: 'RESYNC',
    schemeCode: '118678',
    amcCode: 'nippon-mf',
    amcName: 'Nippon Life India Asset Management Limited',
    schemeName: 'Nippon India Vision Large & Mid Cap Fund',
    file: 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls',
    sheet: 'GS',
    month: '2026-09-30',
    aumCrores: 7384.93,
    officialUrl: 'https://mf.nipponindia.im/InvestorServices/Pages/Monthly-Portfolio-Disclosures.aspx'
  },

  // --- 7 Newly Expanded Authentic Funds ---
  {
    type: 'NEW',
    schemeCode: '145552',
    amcCode: 'motilal-oswal-mf',
    amcName: 'Motilal Oswal Asset Management Company Limited',
    schemeName: 'Motilal Oswal Nasdaq 100 Fund of Fund',
    category: 'Other Scheme - FoF Overseas',
    isFoF: true,
    file: 'YO13_Motilal_Nasdaq100_FoF_September_2026.xlsx',
    sheet: 'YO13',
    month: '2026-09-30',
    aumCrores: 8031.8382,
    expenseRatio: 0.16,
    fundManager: 'Swapnil Mayekar, Rakesh Shetty',
    benchmark: 'NASDAQ 100 TRI',
    exitLoad: '1% if redeemed within 15 days; Nil thereafter',
    officialUrl: 'https://www.motilaloswalmf.com/download/statutory-disclosure'
  },
  {
    type: 'NEW',
    schemeCode: '118803',
    amcCode: 'nippon-mf',
    amcName: 'Nippon Life India Asset Management Limited',
    schemeName: 'Nippon India ELSS Tax Saver Fund',
    category: 'Equity Scheme - ELSS',
    file: 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls',
    sheet: 'TS',
    month: '2026-09-30',
    aumCrores: 14096.24,
    benchmark: 'NIFTY 500 TRI',
    officialUrl: 'https://mf.nipponindia.im/InvestorServices/Pages/Monthly-Portfolio-Disclosures.aspx'
  },
  {
    type: 'NEW',
    schemeCode: '118742',
    amcCode: 'nippon-mf',
    amcName: 'Nippon Life India Asset Management Limited',
    schemeName: 'Nippon India Index Fund - Nifty 50 Plan',
    category: 'Other Scheme - Index Funds',
    file: 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls',
    sheet: 'NF',
    month: '2026-09-30',
    aumCrores: 3461.09,
    benchmark: 'NIFTY 50 TRI',
    officialUrl: 'https://mf.nipponindia.im/InvestorServices/Pages/Monthly-Portfolio-Disclosures.aspx'
  },
  {
    type: 'NEW',
    schemeCode: '118737',
    amcCode: 'nippon-mf',
    amcName: 'Nippon Life India Asset Management Limited',
    schemeName: 'Nippon India Balanced Advantage Fund',
    category: 'Hybrid Scheme - Dynamic Asset Allocation',
    file: 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls',
    sheet: 'NE',
    month: '2026-09-30',
    aumCrores: 9532.23,
    benchmark: 'CRISIL Hybrid 50+50 - Moderate Index',
    officialUrl: 'https://mf.nipponindia.im/InvestorServices/Pages/Monthly-Portfolio-Disclosures.aspx'
  },
  {
    type: 'NEW',
    schemeCode: '150266',
    amcCode: 'baroda-bnp-paribas-mf',
    amcName: 'Baroda BNP Paribas Asset Management India Pvt. Ltd.',
    schemeName: 'Baroda BNP Paribas India Consumption Fund',
    category: 'Equity Schemes - Thematic Fund',
    file: '69_baroda_bnpparibas_2024_09.xls',
    sheet: 'T0ME21',
    month: '2026-09-30',
    aumCrores: 1354.15,
    officialUrl: 'https://www.barodabnpparibasmf.com/downloads/monthly-portfolio-disclosures'
  },
  {
    type: 'NEW',
    schemeCode: '152128',
    amcCode: 'baroda-bnp-paribas-mf',
    amcName: 'Baroda BNP Paribas Asset Management India Pvt. Ltd.',
    schemeName: 'Baroda BNP Paribas Small Cap Fund',
    category: 'Equity Scheme - Small Cap Fund',
    file: '69_baroda_bnpparibas_2024_09.xls',
    sheet: 'T0ME32',
    month: '2026-09-30',
    aumCrores: 1277.21,
    officialUrl: 'https://www.barodabnpparibasmf.com/downloads/monthly-portfolio-disclosures'
  },
  {
    type: 'NEW',
    schemeCode: '150260',
    amcCode: 'baroda-bnp-paribas-mf',
    amcName: 'Baroda BNP Paribas Asset Management India Pvt. Ltd.',
    schemeName: 'BARODA BNP PARIBAS AGGRESSIVE HYBRID FUND',
    category: 'Hybrid Scheme - Aggressive Hybrid Fund',
    file: '69_baroda_bnpparibas_2024_09.xls',
    sheet: 'T0ME19',
    month: '2026-09-30',
    aumCrores: 1197.19,
    officialUrl: 'https://www.barodabnpparibasmf.com/downloads/monthly-portfolio-disclosures'
  }
];

async function main() {
  console.log('=== TASK 4: ATOMIC SAFE IMPORT & RE-SYNC EXECUTION ===\n');
  const parseDisclosureWorkbook = await getParser();

  const auditResults = [];

  for (const item of FUNDS_TO_IMPORT_OR_RESYNC) {
    const startTime = Date.now();
    const filePath = path.join(disclosuresDir, item.file);

    console.log(`\n--------------------------------------------------------------`);
    console.log(`Processing [${item.type}] Scheme ${item.schemeCode}: ${item.schemeName}`);
    console.log(`Source File: ${item.file} | Sheet: ${item.sheet}`);

    if (!fs.existsSync(filePath)) {
      console.error(`File does not exist: ${filePath}`);
      continue;
    }

    const parsed = parseDisclosureWorkbook(filePath, {
      sheetName: item.sheet,
      defaultPortfolioMonth: item.month
    });

    console.log(`Parsed ${parsed.holdings.length} holdings. Total market value: ₹${(parsed.totalValueInInr / 1e7).toFixed(2)} Cr`);

    let sumWeight = 0;
    for (const h of parsed.holdings) sumWeight += h.percentageOfNav;
    console.log(`Sum of percentage weights: ${sumWeight.toFixed(4)}%`);

    const targetDate = new Date(`${item.month}T00:00:00.000Z`);

    // Execute atomic transaction for this scheme
    const txResult = await prisma.$transaction(async (tx) => {
      // 1. Ensure AMC exists
      let amc = await tx.amc.findUnique({ where: { code: item.amcCode } });
      if (!amc) {
        amc = await tx.amc.create({
          data: {
            code: item.amcCode,
            name: item.amcName || item.amcCode
          }
        });
      }

      // 2. Find or Create Mutual Fund
      let fund = await tx.mutualFund.findUnique({ where: { schemeCode: item.schemeCode } });
      const fundUpdateData = {
        portfolioStatus: 'PORTFOLIO_VERIFIED',
        planType: 'Direct',
        optionType: 'Growth',
        ...(item.category ? { category: item.category } : {}),
        ...(item.isFoF !== undefined ? { isFoF: item.isFoF } : {}),
        ...(item.aumCrores !== undefined ? { aumCrores: item.aumCrores } : {}),
        ...(item.expenseRatio !== undefined ? { expenseRatio: item.expenseRatio } : {}),
        ...(item.fundManager ? { fundManager: item.fundManager } : {}),
        ...(item.benchmark ? { benchmark: item.benchmark } : {}),
        ...(item.exitLoad ? { exitLoad: item.exitLoad } : {})
      };

      if (!fund) {
        fund = await tx.mutualFund.create({
          data: {
            schemeCode: item.schemeCode,
            schemeName: item.schemeName,
            amcId: amc.id,
            category: item.category || 'Equity Scheme',
            ...fundUpdateData
          }
        });
      } else {
        fund = await tx.mutualFund.update({
          where: { id: fund.id },
          data: fundUpdateData
        });
      }

      // 3. Upsert securities
      const securityMap = new Map();
      for (const h of parsed.holdings) {
        if (!securityMap.has(h.isin)) {
          const ticker = tickerMap.get(h.isin) || null;
          const sec = await tx.security.upsert({
            where: { isin: h.isin },
            update: {
              name: h.name,
              assetType: h.assetType,
              sector: h.sector || undefined,
              creditRating: h.creditRating || undefined,
              ...(ticker ? { ticker } : {})
            },
            create: {
              isin: h.isin,
              name: h.name,
              assetType: h.assetType,
              sector: h.sector || null,
              creditRating: h.creditRating || null,
              ticker: ticker
            }
          });
          securityMap.set(h.isin, sec);
        }
      }

      // 4. Delete existing monthly holdings for this scheme if re-syncing to guarantee zero duplicates
      const deleted = await tx.fundHolding.deleteMany({
        where: {
          mutualFundId: fund.id,
          portfolioMonth: targetDate
        }
      });
      if (deleted.count > 0) {
        console.log(`Replaced ${deleted.count} existing holdings for clean snapshot`);
      }

      // 5. Insert verified holdings
      let insertedCount = 0;
      for (const h of parsed.holdings) {
        const sec = securityMap.get(h.isin);
        await tx.fundHolding.create({
          data: {
            mutualFundId: fund.id,
            securityId: sec.id,
            portfolioMonth: targetDate,
            quantity: h.quantity !== null && h.quantity !== undefined ? h.quantity : null,
            marketValueInInr: h.marketValueInInr,
            percentageOfNav: h.percentageOfNav
          }
        });
        insertedCount++;
      }

      // 6. Record batch sync log
      const durationMs = Date.now() - startTime;
      await tx.batchSyncLog.create({
        data: {
          mutualFundId: fund.id,
          portfolioMonth: targetDate,
          syncType: 'MONTHLY_HOLDINGS',
          status: 'SUCCESS',
          recordsProcessed: insertedCount,
          source: item.officialUrl,
          executionTimeMs: durationMs
        }
      });

      return {
        fundId: fund.id,
        schemeCode: fund.schemeCode,
        insertedCount,
        durationMs
      };
    });

    console.log(`✓ SUCCESS: ${txResult.insertedCount} holdings ingested in ${txResult.durationMs}ms`);
    auditResults.push({
      schemeCode: item.schemeCode,
      name: item.schemeName,
      type: item.type,
      holdings: txResult.insertedCount,
      sumWeight: `${sumWeight.toFixed(4)}%`,
      aumCrores: item.aumCrores,
      durationMs: txResult.durationMs
    });
  }

  console.log('\n==============================================================');
  console.log('SUMMARY OF IMPORT / RESYNC OPERATIONS:');
  console.table(auditResults);

  await prisma.$disconnect();
}

main().catch(err => {
  console.error('FATAL IMPORT ERROR:', err);
  process.exit(1);
});
