/**
 * PROMPT 6A - Audit Script 4:
 * Detailed Position-Level Financial Reconciliation for all 6 Schemes
 */

const { PrismaClient } = require('@prisma/client');
const xlsx = require('xlsx');
const fs = require('fs');

const prisma = new PrismaClient({
  datasources: {
    db: {
      url: 'postgresql://postgres:7043@localhost:5432/mf_tracker_task4_isolated?schema=public'
    }
  }
});

async function main() {
  console.log('=== DETAILED POSITION-LEVEL FINANCIAL RECONCILIATION ===\n');

  const schemes = [
    {
      code: '152156',
      name: 'Zerodha CASE Nifty LargeMidcap 250 Index Fund',
      file: 'backend/data/verified-disclosures/49_zerodha_largemid250_2026_10.xlsx',
      sheet: 'ZN250',
      expectedDate: '2026-10-31'
    },
    {
      code: '152157',
      name: 'Zerodha CASE ELSS Tax Saver Nifty LargeMidcap 250 Index Fund',
      file: 'backend/data/verified-disclosures/49_zerodha_elss_2026_10.xlsx',
      sheet: 'ZELSS',
      expectedDate: '2026-10-31'
    },
    {
      code: '153905',
      name: 'Zerodha CASE Nifty 50 ETF',
      file: 'backend/data/verified-disclosures/49_zerodha_nifty50etf_2026_10.xlsx',
      sheet: 'ZEN50',
      expectedDate: '2026-10-31'
    },
    {
      code: '153821',
      name: 'Groww Multi Asset Allocation Fund',
      file: 'backend/data/verified-disclosures/78_groww_monthly_portfolio_2024_09.xlsx',
      sheet: 'IB49',
      expectedDate: '2026-09-30'
    },
    {
      code: '154320',
      name: 'Groww Arbitrage Fund',
      file: 'backend/data/verified-disclosures/78_groww_monthly_portfolio_2024_09.xlsx',
      sheet: 'IB67',
      expectedDate: '2026-09-30'
    },
    {
      code: '149355',
      name: 'Tata Corporate Bond Fund',
      file: 'backend/data/verified-disclosures/71_tata_all_schemes_2024_09.xlsx',
      sheet: 'TCORPBF',
      expectedDate: '2024-09-30'
    }
  ];

  for (const s of schemes) {
    console.log(`================================================================`);
    console.log(`SCHEME AUDIT: [${s.code}] ${s.name}`);
    console.log(`================================================================`);

    // 1. Database Record
    const fund = await prisma.mutualFund.findUnique({
      where: { schemeCode: s.code },
      include: {
        amc: true,
        holdings: {
          include: { security: true },
          orderBy: { percentageOfNav: 'desc' }
        },
        syncLogs: {
          orderBy: { startedAt: 'desc' }
        }
      }
    });

    if (!fund) {
      console.error(`ERROR: Scheme ${s.code} not found in database!`);
      continue;
    }

    console.log(`Database Identity:`);
    console.log(`  ID: ${fund.id}`);
    console.log(`  Scheme Code: ${fund.schemeCode}`);
    console.log(`  Scheme Name: ${fund.schemeName}`);
    console.log(`  ISIN: ${fund.isin}`);
    console.log(`  AMC: [${fund.amc.id}] ${fund.amc.name} (${fund.amc.code})`);
    console.log(`  Category: ${fund.category}`);
    console.log(`  Plan Type: ${fund.planType}`);
    console.log(`  Option Type: ${fund.optionType}`);
    console.log(`  Portfolio Status: ${fund.portfolioStatus}`);
    console.log(`  AUM (Stored): ₹${fund.aumCrores} Cr`);

    // Check duplicate holding tuples (mutualFundId, securityId, portfolioMonth)
    const tupleSet = new Set();
    let dupTuples = 0;
    for (const h of fund.holdings) {
      const key = `${h.mutualFundId}_${h.securityId}_${h.portfolioMonth.toISOString()}`;
      if (tupleSet.has(key)) dupTuples++;
      tupleSet.add(key);
    }

    // Asset type breakdown
    const assetBreakdown = {};
    let dbTotalVal = 0;
    let dbTotalWeight = 0;
    for (const h of fund.holdings) {
      const at = h.security.assetType;
      assetBreakdown[at] = (assetBreakdown[at] || 0) + 1;
      dbTotalVal += Number(h.marketValueInInr);
      dbTotalWeight += Number(h.percentageOfNav);
    }

    console.log(`\nDatabase Holdings Analysis:`);
    console.log(`  Total Holdings Count: ${fund.holdings.length}`);
    console.log(`  Duplicate (Fund, Security, Month) Tuples: ${dupTuples}`);
    console.log(`  Asset Types Breakdown:`, assetBreakdown);
    console.log(`  Sum of Market Value: ₹${(dbTotalVal / 1e7).toFixed(4)} Cr`);
    console.log(`  Sum of Percentage of NAV: ${dbTotalWeight.toFixed(4)}%`);

    // Check Sync Logs
    console.log(`\nBatch Sync Logs (${fund.syncLogs.length} total):`);
    fund.syncLogs.slice(0, 3).forEach(sl => {
      console.log(`  - [ID: ${sl.id}] Status: ${sl.status} | Type: ${sl.syncType} | Records: ${sl.recordsProcessed} | Source: ${sl.source} | Started: ${sl.startedAt.toISOString()}`);
    });

    // 2. Original Source Workbook Verification
    const wb = xlsx.readFile(s.file);
    const ws = wb.Sheets[s.sheet];
    const data = xlsx.utils.sheet_to_json(ws, { header: 1 });
    console.log(`\nSource Workbook (${s.file}):`);
    console.log(`  Worksheet: ${s.sheet}`);
    console.log(`  Total Sheet Rows: ${data.length}`);

    // Print statutory headers
    console.log(`  Header Rows:`);
    for (let r = 0; r < Math.min(6, data.length); r++) {
      if (data[r] && data[r].length > 0) {
        console.log(`    Row ${r}: ${JSON.stringify(data[r].filter(Boolean).slice(0, 4))}`);
      }
    }

    console.log('\n');
  }

  await prisma.$disconnect();
}

main().catch(console.error);
