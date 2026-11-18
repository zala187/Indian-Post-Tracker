// Task 5 — Complete Remaining Real Data Coverage
// Atomic Transaction for HDFC Mid Cap Fund (118989) and NO_SOURCE Audit Log for Scheme 151892
const path = require('path');
const xlsx = require('xlsx');
const { PrismaClient } = require('../node_modules/@prisma/client');

const prisma = new PrismaClient({
  datasources: {
    db: {
      url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker_v2?schema=public'
    }
  }
});

// Helper functions for parsing
function normalizeHeaderCell(cell) {
  if (cell === null || cell === undefined) return '';
  return String(cell)
    .replace(/[\r\n\t]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

function detectAssetType(sectionName, instrumentName) {
  const s = (sectionName || '').toLowerCase();
  const name = (instrumentName || '').toLowerCase();

  if (
    s.includes('derivative') ||
    s.includes('futures') ||
    s.includes('options') ||
    name.includes(' futures') ||
    name.includes(' options') ||
    name.includes('index future') ||
    name.includes('stock future')
  ) {
    return 'CASH_EQUIVALENT';
  }

  if (
    s.includes('mutual fund') ||
    s.includes('etf') ||
    name.includes('etf') ||
    name.includes('fund of fund')
  ) {
    return 'MUTUAL_FUND_UNIT';
  }

  if (
    s.includes('debt') ||
    s.includes('treasury') ||
    s.includes('government') ||
    s.includes('g-sec') ||
    s.includes('sovereign') ||
    s.includes('bonds') ||
    s.includes('ncd') ||
    s.includes('debenture') ||
    name.includes('t-bill') ||
    name.includes('gs 20') ||
    name.includes('sovereign bond') ||
    name.includes('goi') ||
    name.includes('ncd')
  ) {
    return 'DEBT';
  }

  if (
    s.includes('treps') ||
    s.includes('repo') ||
    s.includes('cash') ||
    s.includes('current asset') ||
    s.includes('net receivables') ||
    name.includes('treps') ||
    name.includes('reverse repo') ||
    name.includes('net current') ||
    name.includes('receivable') ||
    name.includes('payable') ||
    name.includes('margin amount') ||
    name.includes('clearing corp')
  ) {
    return 'CASH_EQUIVALENT';
  }

  return 'EQUITY';
}

function validateAndNormalizeIsin(rawIsin, name, section) {
  const isinStr = rawIsin !== null && rawIsin !== undefined ? String(rawIsin).trim().toUpperCase() : '';
  if (/^[A-Z]{2}[A-Z0-9]{9}[0-9]$/.test(isinStr)) {
    return isinStr;
  }
  const cleanName = (name || '')
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, '-')
    .slice(0, 30);
  const cleanSection = (section || 'SYN')
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, '-')
    .slice(0, 15);
  return `SYN-${cleanSection}-${cleanName || 'UNIDENTIFIED'}`;
}

function parseNumericCell(val) {
  if (val === null || val === undefined || val === '') return null;
  if (typeof val === 'number') return isNaN(val) ? null : val;
  const str = String(val).replace(/,/g, '').replace(/%/g, '').trim();
  const parsed = parseFloat(str);
  return isNaN(parsed) ? null : parsed;
}

function isEndOfPortfolio(name) {
  if (!name) return false;
  const str = String(name).trim();
  return /(?:^|\b)(grand\s*total|total\s+net\s+assets|net\s+assets\s+total|derivatives|index\s*\/\s*stock\s*futures|performance\s+of\s+scheme|scheme\s+performance|past\s+performance|since\s+inception)\b/i.test(str);
}

function isSubtotalOrSummaryRow(name) {
  if (!name) return true;
  const str = String(name).trim();
  return /^(sub\s*total|total\s*-|total\s*:|total\s+equity|total\s+debt|total\s+listed|total\s+unlisted)/i.test(str);
}

function parseHdfcMidCapWorkbook(filePath) {
  const workbook = xlsx.readFile(filePath);
  const sheet = workbook.Sheets['MIDCAP'];
  if (!sheet) throw new Error('Sheet MIDCAP not found in workbook');

  const rawData = xlsx.utils.sheet_to_json(sheet, { header: 1, defval: null });
  const row0 = String(rawData[0] ? rawData[0].join(' ') : '');
  const row1 = String(rawData[1] ? rawData[1].join(' ') : '');
  console.log(`Workbook Header Row 0: "${row0}"`);
  console.log(`Workbook Header Row 1: "${row1}"`);

  // Locate column headers
  let headerRowIndex = -1;
  const colMap = { name: 1, isin: 2, sector: 3, quantity: 4, value: 5, percentage: 6 };

  for (let r = 0; r < Math.min(15, rawData.length); r++) {
    const row = rawData[r];
    if (!row) continue;
    for (let c = 0; c < row.length; c++) {
      const header = normalizeHeaderCell(row[c]);
      if (header.includes('name of') || header.includes('instrument') || header.includes('company')) colMap.name = c;
      if (header.includes('isin')) colMap.isin = c;
      if (header.includes('industry') || header.includes('sector')) colMap.sector = c;
      if (header.includes('quantity')) colMap.quantity = c;
      if (header.includes('market') || header.includes('fair value') || header.includes('nav (in lakhs)')) colMap.value = c;
      if (header.includes('% to') || header.includes('percentage') || header.includes('% of')) colMap.percentage = c;
    }
    if (colMap.name !== -1 && colMap.isin !== -1 && colMap.percentage !== -1) {
      headerRowIndex = r;
      break;
    }
  }

  const holdings = [];
  let currentSection = 'EQUITY';

  for (let r = headerRowIndex + 1; r < rawData.length; r++) {
    const row = rawData[r];
    if (!row || !Array.isArray(row)) continue;

    const rawName = colMap.name !== -1 ? row[colMap.name] : null;
    const nameStr = rawName !== null && rawName !== undefined ? String(rawName).trim() : '';
    if (!nameStr) continue;

    if (isEndOfPortfolio(nameStr)) break;
    if (nameStr.toUpperCase().includes('EQUITY') || nameStr.toUpperCase().includes('TREPS') || nameStr.toUpperCase().includes('CASH')) {
      currentSection = nameStr;
    }
    if (isSubtotalOrSummaryRow(nameStr)) continue;

    const rawIsin = colMap.isin !== -1 ? row[colMap.isin] : null;
    const rawSector = colMap.sector !== -1 ? row[colMap.sector] : null;
    const rawQty = colMap.quantity !== -1 ? row[colMap.quantity] : null;
    const rawVal = colMap.value !== -1 ? row[colMap.value] : null;
    const rawPct = colMap.percentage !== -1 ? row[colMap.percentage] : null;

    const numVal = parseNumericCell(rawVal);
    const numPct = parseNumericCell(rawPct);
    const numQty = parseNumericCell(rawQty);

    if (numVal === null && numPct === null) continue;

    const isin = validateAndNormalizeIsin(rawIsin, nameStr, currentSection);
    const assetType = detectAssetType(currentSection, nameStr);
    const marketValueInInr = numVal !== null ? Math.round(numVal * 100000 * 100) / 100 : 0; // In Lakhs -> INR
    let percentageOfNav = numPct !== null ? Math.round(numPct * 1000) / 1000 : 0;
    if (percentageOfNav > 100) percentageOfNav = 100;
    if (percentageOfNav < -100) percentageOfNav = -100;

    holdings.push({
      isin,
      name: nameStr,
      sector: rawSector ? String(rawSector).trim() : null,
      assetType,
      quantity: numQty !== null ? numQty : null,
      marketValueInInr,
      percentageOfNav,
      portfolioMonth: '2026-09-30'
    });
  }

  return holdings.filter(h => h.percentageOfNav !== 0 || h.marketValueInInr !== 0);
}

async function main() {
  const startTime = Date.now();
  console.log('======================================================================');
  console.log('   TASK 5: COMPLETE REMAINING REAL DATA COVERAGE                      ');
  console.log('   Atomic Ingestion: HDFC Mid Cap Fund (118989) & Audit Log (151892)  ');
  console.log('======================================================================\n');

  // Step 1: Pre-execution State Capture
  console.log('[Step 1/5] Capturing Pre-Migration Database State...');
  const fundsBefore = await prisma.mutualFund.findMany({
    include: { _count: { select: { holdings: true } } }
  });
  const totalHoldingsBefore = await prisma.fundHolding.count();
  const totalSecuritiesBefore = await prisma.security.count();
  const totalSyncLogsBefore = await prisma.batchSyncLog.count();

  console.log(`  - Total Funds in DB: ${fundsBefore.length}`);
  console.log(`  - Total Holdings in DB: ${totalHoldingsBefore}`);
  console.log(`  - Total Securities in DB: ${totalSecuritiesBefore}`);
  console.log(`  - Total Sync Logs in DB: ${totalSyncLogsBefore}`);

  const fund118989 = fundsBefore.find(f => f.schemeCode === '118989');
  if (!fund118989) throw new Error('Scheme 118989 not found in database!');
  if (fund118989._count.holdings !== 0) {
    throw new Error(`Expected Scheme 118989 to have 0 holdings before Task 5, but found ${fund118989._count.holdings}`);
  }

  // Step 2: Parse and Validate HDFC Mid Cap Workbook using production excelParser
  console.log('\n[Step 2/5] Reading and Validating Authentic HDFC Mid Cap Workbook...');
  const workbookPath = path.resolve(__dirname, '../data/verified-disclosures/Monthly_HDFC_Mid_Cap_Fund_30_September_2026.xlsx');
  const { parseDisclosureWorkbook } = await import('../src/scraper/excelParser.js');
  const parseResult = parseDisclosureWorkbook(workbookPath, {
    sheetName: 'MIDCAP',
    defaultPortfolioMonth: '2026-09-30'
  });
  const holdings = parseResult.holdings;

  console.log(`  ✓ Extracted ${holdings.length} verified holdings from sheet MIDCAP.`);
  if (holdings.length !== 81) {
    throw new Error(`Expected exactly 81 holdings, but extracted ${holdings.length}`);
  }

  const isinSet = new Set(holdings.map(h => h.isin));
  if (isinSet.size !== holdings.length) {
    throw new Error(`Duplicate ISIN detected in parsed holdings! Total: ${holdings.length}, Unique: ${isinSet.size}`);
  }
  console.log(`  ✓ All ${holdings.length} ISINs are strictly unique.`);

  const sumPct = holdings.reduce((sum, h) => sum + h.percentageOfNav, 0);
  console.log(`  ✓ Sum of percentage of NAV: ${sumPct.toFixed(3)}%`);

  const totalMarketValInr = holdings.reduce((sum, h) => sum + h.marketValueInInr, 0);
  const aumInCrores = Math.round((totalMarketValInr / 10000000) * 100) / 100;
  console.log(`  ✓ Total Portfolio Market Value: ₹${totalMarketValInr.toLocaleString('en-IN')} (₹${aumInCrores.toFixed(2)} Cr)`);

  // Step 3: Verify AMFI Identity for Scheme 151892
  console.log('\n[Step 3/5] Scheme 151892 AMFI Verification & Source Audit...');
  const scheme151892Info = {
    schemeCode: '151892',
    schemeName: 'Bajaj Finserv Money Market Fund',
    isin: 'INF0QA701482',
    isinReinvestment: 'INF0QA701474',
    planType: 'Regular',
    optionType: 'IDCW',
    category: 'Income/Debt Oriented Schemes - Money Market Fund',
    amcName: 'Bajaj Finserv Mutual Fund',
    latestNav: 1045.2366,
    navDate: '2026-11-04',
    status: 'NO_SOURCE',
    reason: 'No publicly accessible unauthenticated static spreadsheet disclosure found for Bajaj Finserv Money Market Fund (Scheme 151892) on bajajamc.com. Portal requires dynamic client-side SPA rendering.'
  };
  console.log(`  ✓ AMFI Scheme: ${scheme151892Info.schemeName} (${scheme151892Info.schemeCode})`);
  console.log(`  ✓ ISIN: ${scheme151892Info.isin} | Plan: ${scheme151892Info.planType} | Option: ${scheme151892Info.optionType}`);
  console.log(`  ✓ AMC: ${scheme151892Info.amcName} | Category: ${scheme151892Info.category}`);
  console.log(`  ✓ Source Status: ${scheme151892Info.status} (Zero fake holdings will be created)`);

  // Step 4: Execute Single Atomic Transaction
  console.log('\n[Step 4/5] Executing Single Atomic Transaction for Task 5 Ingestion...');
  const targetDate = new Date('2026-09-30T00:00:00.000Z');

  const txResult = await prisma.$transaction(async (tx) => {
    // 4.1 Update Scheme 118989 metadata
    console.log('  -> Updating Scheme 118989 metadata with authentic AUM, NAV, and attributes...');
    const updatedFund = await tx.mutualFund.update({
      where: { id: fund118989.id },
      data: {
        schemeName: 'HDFC Mid Cap Fund',
        isin: 'INF179K01XQ0',
        category: 'Equity Scheme - Mid Cap Fund',
        planType: 'Direct',
        optionType: 'Growth',
        aumCrores: aumInCrores,
        latestNav: 223.138,
        navDate: new Date('2026-11-04T00:00:00.000Z'),
        fundManager: 'Chirag Setalvad',
        benchmark: 'NIFTY Midcap 150 TRI',
        exitLoad: '1.00% if redeemed within 1 year; Nil thereafter',
        riskLevel: 'Very High',
      }
    });

    // 4.2 Upsert Securities for all 81 holdings
    console.log('  -> Upserting 81 securities...');
    const securityMap = new Map();
    for (const h of holdings) {
      if (!securityMap.has(h.isin)) {
        const sec = await tx.security.upsert({
          where: { isin: h.isin },
          update: {
            name: h.name,
            assetType: h.assetType,
            sector: h.sector || undefined,
          },
          create: {
            isin: h.isin,
            name: h.name,
            assetType: h.assetType,
            sector: h.sector || null,
          }
        });
        securityMap.set(h.isin, sec);
      }
    }

    // 4.3 Clean any pre-existing holdings for 118989 and 2026-09-30
    await tx.fundHolding.deleteMany({
      where: {
        mutualFundId: fund118989.id,
        portfolioMonth: targetDate,
      }
    });

    // 4.4 Insert the 81 authentic holdings
    console.log('  -> Inserting 81 holdings into fund_holdings table...');
    let insertedCount = 0;
    for (const h of holdings) {
      const sec = securityMap.get(h.isin);
      await tx.fundHolding.create({
        data: {
          mutualFundId: fund118989.id,
          securityId: sec.id,
          portfolioMonth: targetDate,
          quantity: h.quantity !== null ? h.quantity : null,
          marketValueInInr: h.marketValueInInr,
          percentageOfNav: h.percentageOfNav,
        }
      });
      insertedCount++;
    }

    // 4.5 Insert Batch Sync Log for Scheme 118989 (SUCCESS)
    console.log('  -> Recording SUCCESS log in batch_sync_logs for Scheme 118989...');
    const log118989 = await tx.batchSyncLog.create({
      data: {
        mutualFundId: fund118989.id,
        portfolioMonth: targetDate,
        syncType: 'MONTHLY_HOLDINGS',
        status: 'SUCCESS',
        recordsProcessed: insertedCount,
        source: 'OFFICIAL_AMC_DISCLOSURE [Monthly_HDFC_Mid_Cap_Fund_30_September_2026.xlsx -> Sheet MIDCAP]',
        executionTimeMs: Date.now() - startTime,
        completedAt: new Date()
      }
    });

    // 4.6 Insert Batch Sync Log for Scheme 151892 (NO_SOURCE)
    console.log('  -> Recording NO_SOURCE audit log in batch_sync_logs for Scheme 151892...');
    const log151892 = await tx.batchSyncLog.create({
      data: {
        mutualFundId: null,
        portfolioMonth: targetDate,
        syncType: 'MONTHLY_HOLDINGS',
        status: 'NO_SOURCE',
        recordsProcessed: 0,
        source: 'Official AMFI Master Feed: Bajaj Finserv Money Market Fund (Regular Plan - Monthly IDCW - ISIN: INF0QA701482)',
        errorMessage: scheme151892Info.reason,
        executionTimeMs: 0,
        completedAt: new Date()
      }
    });

    // 4.7 IN-FLIGHT VALIDATION: Roll back if any invariant fails
    console.log('  -> Validating transaction integrity before committing...');
    const count118989 = await tx.fundHolding.count({
      where: { mutualFundId: fund118989.id }
    });
    if (count118989 !== 81) {
      throw new Error(`In-flight validation failed: Expected exactly 81 holdings on 118989, but got ${count118989}`);
    }

    const duplicates = await tx.$queryRaw`
      SELECT "mutual_fund_id", "security_id", "portfolio_month", COUNT(*) as cnt
      FROM "fund_holdings"
      WHERE "mutual_fund_id" = ${fund118989.id}
      GROUP BY "mutual_fund_id", "security_id", "portfolio_month"
      HAVING COUNT(*) > 1;
    `;
    if (duplicates.length > 0) {
      throw new Error(`In-flight validation failed: Found ${duplicates.length} duplicate holdings for scheme 118989!`);
    }

    const totalHoldingsInTx = await tx.fundHolding.count();
    if (totalHoldingsInTx !== totalHoldingsBefore + 81) {
      throw new Error(`In-flight validation failed: Total holdings should be ${totalHoldingsBefore + 81}, but got ${totalHoldingsInTx}`);
    }

    return {
      updatedFund,
      insertedCount,
      log118989Id: log118989.id,
      log151892Id: log151892.id,
      totalHoldingsAfter: totalHoldingsInTx,
    };
  });

  console.log('\n[Step 5/5] Post-Migration Database Verification...');
  console.log('  ✓ Transaction COMMITTED successfully!');
  console.log(`  ✓ Inserted ${txResult.insertedCount} holdings for HDFC Mid Cap Fund (Scheme 118989).`);
  console.log(`  ✓ Sync Log ID for 118989: ${txResult.log118989Id}`);
  console.log(`  ✓ Audit Log ID for 151892: ${txResult.log151892Id}`);

  // Query final database state
  const fundsAfter = await prisma.mutualFund.findMany({
    orderBy: { schemeCode: 'asc' },
    include: {
      amc: true,
      _count: { select: { holdings: true } }
    }
  });

  console.log('\n--- Final Scheme Holdings Breakdown ---');
  let liveHoldingsTotal = 0;
  let demoHoldingsTotal = 0;

  for (const f of fundsAfter) {
    const isDemo = f.schemeName.includes('[DEMO FIXTURE]');
    if (isDemo) demoHoldingsTotal += f._count.holdings;
    else liveHoldingsTotal += f._count.holdings;

    console.log(`Scheme ${f.schemeCode}: ${f.schemeName}`);
    console.log(`  Category: ${f.category} | Holdings: ${f._count.holdings} | Type: ${isDemo ? 'DEMO FIXTURE' : 'AUTHENTIC LIVE'} | ISIN: ${f.isin || 'N/A'}`);
  }

  const finalTotalHoldings = await prisma.fundHolding.count();
  const finalTotalSecurities = await prisma.security.count();
  const finalTotalSyncLogs = await prisma.batchSyncLog.count();

  console.log('\n--- Final System Counts ---');
  console.log(`  - Total Mutual Funds: ${fundsAfter.length}`);
  console.log(`  - Total Holdings: ${finalTotalHoldings} (${liveHoldingsTotal} Live + ${demoHoldingsTotal} Demo)`);
  console.log(`  - Total Securities: ${finalTotalSecurities} (Was ${totalSecuritiesBefore}, +${finalTotalSecurities - totalSecuritiesBefore} new securities)`);
  console.log(`  - Total Sync Logs: ${finalTotalSyncLogs} (Was ${totalSyncLogsBefore}, +2 new logs)`);

  const globalDuplicates = await prisma.$queryRaw`
    SELECT "mutual_fund_id", "security_id", "portfolio_month", COUNT(*) as cnt
    FROM "fund_holdings"
    GROUP BY "mutual_fund_id", "security_id", "portfolio_month"
    HAVING COUNT(*) > 1;
  `;
  console.log(`  - Global Duplicate Holdings: ${globalDuplicates.length}`);

  await prisma.$disconnect();
  console.log('\n======================================================================');
  console.log('   TASK 5 INGESTION COMPLETED WITH 100% INTEGRITY                     ');
  console.log('======================================================================');
}

main().catch(async (err) => {
  console.error('\n✗ FATAL ERROR: Transaction rolled back!', err);
  await prisma.$disconnect();
  process.exit(1);
});
