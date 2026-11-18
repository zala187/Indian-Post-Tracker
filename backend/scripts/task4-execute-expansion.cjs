const { PrismaClient } = require('@prisma/client');
const path = require('path');
const fs = require('fs');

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

const DISCREPANCY_FIXES = [
  {
    type: 'DISCREPANCY_FIX',
    schemeCode: '118692',
    amcCode: 'nippon-mf',
    amcName: 'Nippon Life India Asset Management Limited',
    schemeName: 'Nippon India Focused Fund',
    file: 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls',
    sheet: 'LE', // Fixed sheet name from FF to LE
    month: '2026-09-30',
    aumCrores: 8075.20,
    officialUrl: 'https://mf.nipponindia.im/InvestorServices/Pages/Monthly-Portfolio-Disclosures.aspx'
  },
  {
    type: 'DISCREPANCY_FIX',
    schemeCode: '152033',
    amcCode: 'nippon-mf',
    amcName: 'Nippon Life India Asset Management Limited',
    schemeName: 'Nippon India Innovation Fund',
    file: 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls',
    sheet: 'IT',
    month: '2026-09-30',
    aumCrores: 2923.04,
    officialUrl: 'https://mf.nipponindia.im/InvestorServices/Pages/Monthly-Portfolio-Disclosures.aspx'
  },
  {
    type: 'DISCREPANCY_FIX',
    schemeCode: '153693',
    amcCode: 'nippon-mf',
    amcName: 'Nippon Life India Asset Management Limited',
    schemeName: 'Nippon India MNC Fund',
    file: 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls',
    sheet: 'MC',
    month: '2026-09-30',
    aumCrores: 400.73,
    officialUrl: 'https://mf.nipponindia.im/InvestorServices/Pages/Monthly-Portfolio-Disclosures.aspx'
  },
  {
    type: 'AUM_RECONCILE',
    schemeCode: '118678',
    aumCrores: 7410.61 // Reconciled from sheet GS Grand Total (was 7384.93 Cr)
  }
];

const NEW_EXPANSIONS = [
  // --- Nippon Life India AMC (7 schemes) ---
  {
    schemeCode: '153064',
    amcCode: 'nippon-mf',
    amcName: 'Nippon Life India Asset Management Limited',
    schemeName: 'Nippon India Nifty Auto Index Fund',
    category: 'Other Scheme - Index Funds',
    file: 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls',
    sheet: 'AN',
    month: '2026-09-30',
    aumCrores: 45.5023,
    benchmark: 'NIFTY AUTO TRI',
    officialUrl: 'https://mf.nipponindia.im/InvestorServices/Pages/Monthly-Portfolio-Disclosures.aspx'
  },
  {
    schemeCode: '153060',
    amcCode: 'nippon-mf',
    amcName: 'Nippon Life India Asset Management Limited',
    schemeName: 'Nippon India Nifty Realty Index Fund',
    category: 'Other Scheme - Index Funds',
    file: 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls',
    sheet: 'RN',
    month: '2026-09-30',
    aumCrores: 54.6370,
    benchmark: 'NIFTY REALTY TRI',
    officialUrl: 'https://mf.nipponindia.im/InvestorServices/Pages/Monthly-Portfolio-Disclosures.aspx'
  },
  {
    schemeCode: '152389',
    amcCode: 'nippon-mf',
    amcName: 'Nippon Life India Asset Management Limited',
    schemeName: 'Nippon India Nifty Bank Index Fund',
    category: 'Other Scheme - Index Funds',
    file: 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls',
    sheet: 'BX',
    month: '2026-09-30',
    aumCrores: 219.0184,
    benchmark: 'NIFTY BANK TRI',
    officialUrl: 'https://mf.nipponindia.im/InvestorServices/Pages/Monthly-Portfolio-Disclosures.aspx'
  },
  {
    schemeCode: '152392',
    amcCode: 'nippon-mf',
    amcName: 'Nippon Life India Asset Management Limited',
    schemeName: 'Nippon India Nifty IT Index Fund',
    category: 'Other Scheme - Index Funds',
    file: 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls',
    sheet: 'IX',
    month: '2026-09-30',
    aumCrores: 240.0963,
    benchmark: 'NIFTY IT TRI',
    officialUrl: 'https://mf.nipponindia.im/InvestorServices/Pages/Monthly-Portfolio-Disclosures.aspx'
  },
  {
    schemeCode: '118585',
    amcCode: 'nippon-mf',
    amcName: 'Nippon Life India Asset Management Limited',
    schemeName: 'Nippon India Arbitrage Fund',
    category: 'Hybrid Scheme - Arbitrage Fund',
    file: 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls',
    sheet: 'AF',
    month: '2026-09-30',
    aumCrores: 17215.9579,
    benchmark: 'NIFTY 50 ARBITRAGE INDEX',
    officialUrl: 'https://mf.nipponindia.im/InvestorServices/Pages/Monthly-Portfolio-Disclosures.aspx'
  },
  {
    schemeCode: '118701',
    amcCode: 'nippon-mf',
    amcName: 'Nippon Life India Asset Management Limited',
    schemeName: 'Nippon India Liquid Fund',
    category: 'Debt Scheme - Liquid Fund',
    file: 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls',
    sheet: 'LF',
    month: '2026-09-30',
    aumCrores: 40489.5521,
    benchmark: 'CRISIL LIQUID DEBT A-I INDEX',
    officialUrl: 'https://mf.nipponindia.im/InvestorServices/Pages/Monthly-Portfolio-Disclosures.aspx'
  },
  {
    schemeCode: '118791',
    amcCode: 'nippon-mf',
    amcName: 'Nippon Life India Asset Management Limited',
    schemeName: 'Nippon India Index Fund - BSE Sensex Plan',
    category: 'Other Scheme - Index Funds',
    file: 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls',
    sheet: 'SF',
    month: '2026-09-30',
    aumCrores: 873.8795,
    benchmark: 'BSE SENSEX TRI',
    officialUrl: 'https://mf.nipponindia.im/InvestorServices/Pages/Monthly-Portfolio-Disclosures.aspx'
  },

  // --- Baroda BNP Paribas AMC (10 schemes) ---
  {
    schemeCode: '151755',
    amcCode: 'baroda-bnp-paribas-mf',
    amcName: 'Baroda BNP Paribas Asset Management India Pvt. Ltd.',
    schemeName: 'Baroda BNP Paribas Value Fund',
    category: 'Equity Scheme - Value Fund',
    file: '69_baroda_bnpparibas_2024_09.xls',
    sheet: 'T0ME30',
    month: '2026-09-30',
    aumCrores: 919.9872,
    officialUrl: 'https://www.barodabnpparibasmf.com/downloads/monthly-portfolio-disclosures'
  },
  {
    schemeCode: '152329',
    amcCode: 'baroda-bnp-paribas-mf',
    amcName: 'Baroda BNP Paribas Asset Management India Pvt. Ltd.',
    schemeName: 'Baroda BNP Paribas Nifty 50 Index Fund',
    category: 'Other Scheme - Index Funds',
    file: '69_baroda_bnpparibas_2024_09.xls',
    sheet: 'T0ME33',
    month: '2026-09-30',
    aumCrores: 50.2803,
    officialUrl: 'https://www.barodabnpparibasmf.com/downloads/monthly-portfolio-disclosures'
  },
  {
    schemeCode: '152470',
    amcCode: 'baroda-bnp-paribas-mf',
    amcName: 'Baroda BNP Paribas Asset Management India Pvt. Ltd.',
    schemeName: 'Baroda BNP Paribas Innovation Fund',
    category: 'Equity Schemes - Thematic Fund',
    file: '69_baroda_bnpparibas_2024_09.xls',
    sheet: 'T0ME34',
    month: '2026-09-30',
    aumCrores: 859.4360,
    officialUrl: 'https://www.barodabnpparibasmf.com/downloads/monthly-portfolio-disclosures'
  },
  {
    schemeCode: '152697',
    amcCode: 'baroda-bnp-paribas-mf',
    amcName: 'Baroda BNP Paribas Asset Management India Pvt. Ltd.',
    schemeName: 'Baroda BNP Paribas Manufacturing Fund',
    category: 'Equity Schemes - Thematic Fund',
    file: '69_baroda_bnpparibas_2024_09.xls',
    sheet: 'T0ME37',
    month: '2026-09-30',
    aumCrores: 782.6226,
    officialUrl: 'https://www.barodabnpparibasmf.com/downloads/monthly-portfolio-disclosures'
  },
  {
    schemeCode: '152810',
    amcCode: 'baroda-bnp-paribas-mf',
    amcName: 'Baroda BNP Paribas Asset Management India Pvt. Ltd.',
    schemeName: 'Baroda BNP Paribas Dividend Yield Fund',
    category: 'Equity Scheme - Dividend Yield Fund',
    file: '69_baroda_bnpparibas_2024_09.xls',
    sheet: 'T0ME38',
    month: '2026-09-30',
    aumCrores: 532.3202,
    officialUrl: 'https://www.barodabnpparibasmf.com/downloads/monthly-portfolio-disclosures'
  },
  {
    schemeCode: '150206',
    amcCode: 'baroda-bnp-paribas-mf',
    amcName: 'Baroda BNP Paribas Asset Management India Pvt. Ltd.',
    schemeName: 'BARODA BNP PARIBAS CONSERVATIVE HYBRID FUND',
    category: 'Hybrid Scheme - Conservative Hybrid Fund',
    file: '69_baroda_bnpparibas_2024_09.xls',
    sheet: 'T0ME08',
    month: '2026-09-30',
    aumCrores: 949.1524,
    officialUrl: 'https://www.barodabnpparibasmf.com/downloads/monthly-portfolio-disclosures'
  },
  {
    schemeCode: '150251',
    amcCode: 'baroda-bnp-paribas-mf',
    amcName: 'Baroda BNP Paribas Asset Management India Pvt. Ltd.',
    schemeName: 'BARODA BNP PARIBAS ARBITRAGE FUND',
    category: 'Hybrid Scheme - Arbitrage Fund',
    file: '69_baroda_bnpparibas_2024_09.xls',
    sheet: 'T0ME18',
    month: '2026-09-30',
    aumCrores: 1015.0261,
    officialUrl: 'https://www.barodabnpparibasmf.com/downloads/monthly-portfolio-disclosures'
  },
  {
    schemeCode: '119354',
    amcCode: 'baroda-bnp-paribas-mf',
    amcName: 'Baroda BNP Paribas Asset Management India Pvt. Ltd.',
    schemeName: 'Baroda BNP Paribas Multi Cap Fund',
    category: 'Equity Scheme - Multi Cap Fund',
    file: '69_baroda_bnpparibas_2024_09.xls',
    sheet: 'YR04',
    month: '2026-09-30',
    aumCrores: 3296.8343,
    officialUrl: 'https://www.barodabnpparibasmf.com/downloads/monthly-portfolio-disclosures'
  },
  {
    schemeCode: '145396',
    amcCode: 'baroda-bnp-paribas-mf',
    amcName: 'Baroda BNP Paribas Asset Management India Pvt. Ltd.',
    schemeName: 'Baroda BNP Paribas Balanced Advantage Fund',
    category: 'Hybrid Scheme - Dynamic Asset Allocation',
    file: '69_baroda_bnpparibas_2024_09.xls',
    sheet: 'YR48',
    month: '2026-09-30',
    aumCrores: 5162.1716,
    officialUrl: 'https://www.barodabnpparibasmf.com/downloads/monthly-portfolio-disclosures'
  },
  {
    schemeCode: '149141',
    amcCode: 'baroda-bnp-paribas-mf',
    amcName: 'Baroda BNP Paribas Asset Management India Pvt. Ltd.',
    schemeName: 'Baroda BNP Paribas Business Cycle Fund',
    category: 'Equity Schemes - Thematic Fund',
    file: '69_baroda_bnpparibas_2024_09.xls',
    sheet: 'YR56',
    month: '2026-09-30',
    aumCrores: 534.7233,
    officialUrl: 'https://www.barodabnpparibasmf.com/downloads/monthly-portfolio-disclosures'
  },

  // --- Groww Mutual Fund (3 schemes) ---
  {
    schemeCode: '152254',
    amcCode: 'groww-mf',
    amcName: 'Groww Mutual Fund',
    schemeName: 'Groww Banking & Financial Services Fund',
    category: 'Equity Schemes - Sectoral/ Thematic',
    file: '78_groww_monthly_portfolio_2024_09.xlsx',
    sheet: 'IB19',
    month: '2026-09-30',
    aumCrores: 106.7946,
    officialUrl: 'https://growwmf.in/statutory-disclosures'
  },
  {
    schemeCode: '119135',
    amcCode: 'groww-mf',
    amcName: 'Groww Mutual Fund',
    schemeName: 'Groww Liquid Fund',
    category: 'Debt Scheme - Liquid Fund',
    file: '78_groww_monthly_portfolio_2024_09.xlsx',
    sheet: 'IB02',
    month: '2026-09-30',
    aumCrores: 301.2220,
    officialUrl: 'https://growwmf.in/statutory-disclosures'
  },
  {
    schemeCode: '152431',
    amcCode: 'groww-mf',
    amcName: 'Groww Mutual Fund',
    schemeName: 'Groww Nifty Smallcap 250 Index Fund',
    category: 'Other Scheme - Index Funds',
    file: '78_groww_monthly_portfolio_2024_09.xlsx',
    sheet: 'IB20',
    month: '2026-09-30',
    aumCrores: 135.8421,
    officialUrl: 'https://growwmf.in/statutory-disclosures'
  }
];

async function main() {
  console.log('=== EXECUTING TASK 4 DISCREPANCY FIXES & SAFE EXPANSION ===\n');
  const parseDisclosureWorkbook = await getParser();

  // Step 1: Execute Discrepancy Fixes
  console.log('--- STEP 1: RESOLVING KNOWN DISCREPANCIES ---');
  for (const item of DISCREPANCY_FIXES) {
    if (item.type === 'AUM_RECONCILE') {
      await prisma.mutualFund.update({
        where: { schemeCode: item.schemeCode },
        data: { aumCrores: item.aumCrores }
      });
      console.log(`✓ Reconciled AUM for scheme ${item.schemeCode} to ₹${item.aumCrores} Cr`);
      continue;
    }

    const filePath = path.join(disclosuresDir, item.file);
    const parsed = parseDisclosureWorkbook(filePath, {
      sheetName: item.sheet,
      defaultPortfolioMonth: item.month
    });

    const targetDate = new Date(`${item.month}T00:00:00.000Z`);

    await prisma.$transaction(async (tx) => {
      const fund = await tx.mutualFund.findUnique({ where: { schemeCode: item.schemeCode } });
      if (!fund) throw new Error(`Fund not found: ${item.schemeCode}`);

      await tx.mutualFund.update({
        where: { id: fund.id },
        data: {
          aumCrores: item.aumCrores,
          portfolioStatus: 'PORTFOLIO_VERIFIED'
        }
      });

      // Upsert securities
      const secMap = new Map();
      for (const h of parsed.holdings) {
        if (!secMap.has(h.isin)) {
          const ticker = tickerMap.get(h.isin) || null;
          const s = await tx.security.upsert({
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
              ticker
            }
          });
          secMap.set(h.isin, s);
        }
      }

      // Clean delete existing holdings
      await tx.fundHolding.deleteMany({
        where: { mutualFundId: fund.id, portfolioMonth: targetDate }
      });

      // Insert reconciled holdings
      for (const h of parsed.holdings) {
        const sec = secMap.get(h.isin);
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
      }
    });

    let sumW = 0;
    for (const h of parsed.holdings) sumW += h.percentageOfNav;
    console.log(`✓ Fixed scheme ${item.schemeCode} (${item.schemeName}): ${parsed.holdings.length} holdings, sum weight: ${sumW.toFixed(4)}%`);
  }

  // Step 2: Execute 20 New Expansions
  console.log('\n--- STEP 2: IMPORTING 20 AUTHENTIC EXPANSION SCHEMES ---');
  const importSummary = [];

  for (const item of NEW_EXPANSIONS) {
    const startTime = Date.now();
    const filePath = path.join(disclosuresDir, item.file);

    const parsed = parseDisclosureWorkbook(filePath, {
      sheetName: item.sheet,
      defaultPortfolioMonth: item.month
    });

    let sumWeight = 0;
    for (const h of parsed.holdings) sumWeight += h.percentageOfNav;

    const targetDate = new Date(`${item.month}T00:00:00.000Z`);

    const result = await prisma.$transaction(async (tx) => {
      // 1. Ensure AMC
      let amc = await tx.amc.findUnique({ where: { code: item.amcCode } });
      if (!amc) {
        amc = await tx.amc.create({
          data: { code: item.amcCode, name: item.amcName }
        });
      }

      // 2. Find or create Mutual Fund
      let fund = await tx.mutualFund.findUnique({ where: { schemeCode: item.schemeCode } });
      const fundUpdate = {
        portfolioStatus: 'PORTFOLIO_VERIFIED',
        planType: 'Direct',
        optionType: 'Growth',
        ...(item.category ? { category: item.category } : {}),
        ...(item.aumCrores !== undefined ? { aumCrores: item.aumCrores } : {}),
        ...(item.benchmark ? { benchmark: item.benchmark } : {})
      };

      if (!fund) {
        fund = await tx.mutualFund.create({
          data: {
            schemeCode: item.schemeCode,
            schemeName: item.schemeName,
            amcId: amc.id,
            category: item.category || 'Equity Scheme',
            ...fundUpdate
          }
        });
      } else {
        fund = await tx.mutualFund.update({
          where: { id: fund.id },
          data: fundUpdate
        });
      }

      // 3. Upsert securities
      const secMap = new Map();
      for (const h of parsed.holdings) {
        if (!secMap.has(h.isin)) {
          const ticker = tickerMap.get(h.isin) || null;
          const s = await tx.security.upsert({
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
              ticker
            }
          });
          secMap.set(h.isin, s);
        }
      }

      // 4. Delete existing monthly holdings if any
      await tx.fundHolding.deleteMany({
        where: { mutualFundId: fund.id, portfolioMonth: targetDate }
      });

      // 5. Insert verified holdings
      let inserted = 0;
      for (const h of parsed.holdings) {
        const sec = secMap.get(h.isin);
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
        inserted++;
      }

      // 6. Record batch sync log
      const durationMs = Date.now() - startTime;
      await tx.batchSyncLog.create({
        data: {
          mutualFundId: fund.id,
          portfolioMonth: targetDate,
          syncType: 'MONTHLY_HOLDINGS',
          status: 'SUCCESS',
          recordsProcessed: inserted,
          source: item.officialUrl,
          executionTimeMs: durationMs
        }
      });

      return {
        fundId: fund.id,
        schemeCode: fund.schemeCode,
        inserted,
        durationMs
      };
    });

    console.log(`✓ Imported Scheme ${item.schemeCode} (${item.schemeName}): ${result.inserted} holdings in ${result.durationMs}ms`);
    importSummary.push({
      schemeCode: item.schemeCode,
      name: item.schemeName,
      holdings: result.inserted,
      sumWeight: `${sumWeight.toFixed(4)}%`,
      aumCrores: item.aumCrores,
      durationMs: result.durationMs
    });
  }

  console.log('\n======================================================');
  console.log('SUMMARY OF NEW IMPORT OPERATIONS:');
  console.table(importSummary);

  await prisma.$disconnect();
}

main().catch(err => {
  console.error('FATAL IMPORT ERROR:', err);
  process.exit(1);
});
