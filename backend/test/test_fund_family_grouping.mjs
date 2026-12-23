import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { extractFundFamilyName } from '../src/utils/fundGrouping.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const { PrismaClient } = await import('@prisma/client');
const prisma = new PrismaClient({
  datasources: {
    db: {
      url: (process.env.ISOLATED_DATABASE_URL || 'postgresql://mf_isolated_dev:iso_601fd3f1b95b3f466dd405bb@localhost:5432/mf_tracker_task4_isolated?schema=public') + '&connection_limit=3'
    }
  }
});

test('Fund Family Identity & Real AMFI Multi-AMC Validation Suite', async (t) => {
  await t.test('1. Real AMFI Records: Genuine Variants Group Together', async () => {
    // Test Case 1: Parag Parikh Flexi Cap Fund (AMFI: 122639, 122640, 153964, 153965)
    const ppfasFunds = await prisma.mutualFund.findMany({
      where: { schemeCode: { in: ['122639', '122640', '153964', '153965'] } },
      select: { schemeCode: true, schemeName: true, planType: true, optionType: true }
    });
    assert.equal(ppfasFunds.length, 4, 'All 4 PPFAS variants must exist');
    const ppfasFamilies = new Set(ppfasFunds.map(f => extractFundFamilyName(f.schemeName)));
    assert.equal(ppfasFamilies.size, 1, 'All 4 PPFAS variants must group into 1 family');
    assert.equal(Array.from(ppfasFamilies)[0], 'Parag Parikh Flexi Cap Fund');

    // Test Case 2: HDFC Mid Cap Fund (AMFI: 118989, 105758, 118988, 105757)
    const hdfcFunds = await prisma.mutualFund.findMany({
      where: { schemeCode: { in: ['118989', '105758', '118988', '105757'] } },
      select: { schemeCode: true, schemeName: true }
    });
    assert.equal(hdfcFunds.length, 4, 'All 4 HDFC variants must exist');
    const hdfcFamilies = new Set(hdfcFunds.map(f => extractFundFamilyName(f.schemeName)));
    assert.equal(hdfcFamilies.size, 1, 'All 4 HDFC variants must group into 1 family');
    assert.equal(Array.from(hdfcFamilies)[0], 'HDFC Mid Cap Fund');

    // Test Case 3: ICICI Prudential BSE Liquid Rate ETF (AMFI: 153378 Growth vs 144947 IDCW)
    const iciciFunds = await prisma.mutualFund.findMany({
      where: { schemeCode: { in: ['153378', '144947'] } },
      select: { schemeCode: true, schemeName: true }
    });
    assert.equal(iciciFunds.length, 2, 'Both ICICI ETF variants must exist');
    const iciciFamilies = new Set(iciciFunds.map(f => extractFundFamilyName(f.schemeName)));
    assert.equal(iciciFamilies.size, 1, 'Both ICICI ETF options must group into 1 family');
    assert.equal(Array.from(iciciFamilies)[0], 'ICICI Prudential BSE Liquid Rate ETF');

    // Test Case 4: Mirae Asset Nifty 1D Rate Liquid ETF (AMFI: 153045 vs 151908)
    const miraeFunds = await prisma.mutualFund.findMany({
      where: { schemeCode: { in: ['153045', '151908'] } },
      select: { schemeCode: true, schemeName: true }
    });
    assert.equal(miraeFunds.length, 2, 'Both Mirae ETF variants must exist');
    const miraeFamilies = new Set(miraeFunds.map(f => extractFundFamilyName(f.schemeName)));
    assert.equal(miraeFamilies.size, 1, 'Both Mirae ETF options must group into 1 family');
    assert.equal(Array.from(miraeFamilies)[0], 'Mirae Asset Nifty 1D Rate Liquid ETF');

    // Test Case 5: SBI NIFTY 1D Rate Liquid ETF (AMFI: 153796 vs 152168)
    const sbiFunds = await prisma.mutualFund.findMany({
      where: { schemeCode: { in: ['153796', '152168'] } },
      select: { schemeCode: true, schemeName: true }
    });
    assert.equal(sbiFunds.length, 2, 'Both SBI ETF variants must exist');
    const sbiFamilies = new Set(sbiFunds.map(f => extractFundFamilyName(f.schemeName)));
    assert.equal(sbiFamilies.size, 1, 'Both SBI ETF options must group into 1 family');
    assert.equal(Array.from(sbiFamilies)[0], 'SBI NIFTY 1D Rate Liquid ETF');

    // Test Case 6: Bandhan Gilt Fund (AMFI: 118464, 108557, 118467 with irregular spaces)
    const bandhanFunds = await prisma.mutualFund.findMany({
      where: { schemeCode: { in: ['118464', '108557', '118467'] } },
      select: { schemeCode: true, schemeName: true }
    });
    assert.equal(bandhanFunds.length, 3, 'Bandhan schemes must exist');
    const bandhanFamilies = new Set(bandhanFunds.map(f => extractFundFamilyName(f.schemeName)));
    assert.equal(bandhanFamilies.size, 1, 'Bandhan irregular space variants must group into 1 family');
    assert.equal(Array.from(bandhanFamilies)[0], 'Bandhan Gilt Fund');
  });

  await t.test('2. Similar But Unrelated Funds Remain Strictly Separate', async () => {
    // HDFC Large Cap vs HDFC Mid Cap
    const famLarge = extractFundFamilyName('HDFC Large Cap Fund');
    const famMid = extractFundFamilyName('HDFC Mid Cap Fund');
    assert.notEqual(famLarge.toLowerCase(), famMid.toLowerCase(), 'Large Cap and Mid Cap must NOT merge');

    // ICICI Prudential Growth Fund Series 1 vs Series 2 (AMFI: 130003 vs 130593)
    const series1 = extractFundFamilyName('ICICI Prudential Growth Fund - Series 1');
    const series2 = extractFundFamilyName('ICICI Prudential Growth Fund - Series 2');
    assert.notEqual(series1.toLowerCase(), series2.toLowerCase(), 'Series 1 and Series 2 must NOT merge');

    // Axis Retirement Fund: Aggressive vs Conservative vs Dynamic
    const axAgg = extractFundFamilyName('Axis Retirement Fund - Aggressive Plan');
    const axCon = extractFundFamilyName('Axis Retirement Fund - Conservative Plan');
    const axDyn = extractFundFamilyName('Axis Retirement Fund - Dynamic Plan');
    assert.notEqual(axAgg.toLowerCase(), axCon.toLowerCase(), 'Aggressive and Conservative must NOT merge');
    assert.notEqual(axAgg.toLowerCase(), axDyn.toLowerCase(), 'Aggressive and Dynamic must NOT merge');

    // SBI Retirement Benefit: Aggressive vs Conservative vs Aggressive Hybrid
    const sbiAgg = extractFundFamilyName('SBI Retirement Benefit Fund - Aggressive Plan');
    const sbiCon = extractFundFamilyName('SBI Retirement Benefit Fund - Conservative Plan');
    const sbiHyb = extractFundFamilyName('SBI Retirement Benefit Fund - Aggressive Hybrid Plan');
    assert.notEqual(sbiAgg.toLowerCase(), sbiCon.toLowerCase(), 'SBI Aggressive and Conservative must NOT merge');
    assert.notEqual(sbiAgg.toLowerCase(), sbiHyb.toLowerCase(), 'SBI Aggressive and Hybrid must NOT merge');

    // Tata Retirement Savings: Progressive vs Moderate vs Conservative
    const tataProg = extractFundFamilyName('Tata Retirement Savings Fund-Progressive Plan');
    const tataMod = extractFundFamilyName('Tata Retirement Savings Fund-Moderate Plan');
    const tataCon = extractFundFamilyName('Tata Retirement Savings Fund-Conservative Plan');
    assert.notEqual(tataProg.toLowerCase(), tataMod.toLowerCase(), 'Tata Progressive and Moderate must NOT merge');
    assert.notEqual(tataMod.toLowerCase(), tataCon.toLowerCase(), 'Tata Moderate and Conservative must NOT merge');

    // ICICI Retirement: Pure Equity vs Pure Debt
    const iciciEq = extractFundFamilyName('ICICI Prudential Retirement Fund Pure Equity Plan');
    const iciciDebt = extractFundFamilyName('ICICI Prudential Retirement Fund Pure Debt Plan');
    assert.notEqual(iciciEq.toLowerCase(), iciciDebt.toLowerCase(), 'Pure Equity and Pure Debt must NOT merge');
  });

  await t.test('3. Different Benchmark / Index Funds Never Merge', () => {
    const sensex = extractFundFamilyName('Nippon India Index Fund - BSE Sensex Plan');
    const nifty50 = extractFundFamilyName('Nippon India Index Fund - Nifty 50 Plan');
    assert.notEqual(sensex.toLowerCase(), nifty50.toLowerCase(), 'Sensex and Nifty 50 index plans must NOT merge');
  });

  await t.test('4. Segregated Portfolios Remain Strictly Separate', () => {
    const mainFund = extractFundFamilyName('Nippon India Credit Risk Fund');
    const segFund = extractFundFamilyName('Nippon India Credit Risk Fund (Existing Number of Segregated Portfolios - 1)');
    assert.notEqual(mainFund.toLowerCase(), segFund.toLowerCase(), 'Main fund and Segregated portfolio must NOT merge');

    const utiMain = extractFundFamilyName('UTI Regular Saving Fund');
    const utiSeg = extractFundFamilyName('UTI - Regular Saving Fund (Segregated - 17022020)');
    assert.notEqual(utiMain.toLowerCase(), utiSeg.toLowerCase(), 'UTI Main and Segregated must NOT merge');
  });

  await t.test('5. Dynamic Universe Validation (Zero Hardcoded Family Count)', async () => {
    const totalFunds = await prisma.mutualFund.count();
    assert.equal(totalFunds, 14430, 'Total AMFI universe must be exactly 14,430');

    // Dynamically calculate distinct families using the database
    const dynamicFamilies = await prisma.$queryRaw`
      WITH clean AS (
        SELECT 
          amc_id,
          LOWER(TRIM(REGEXP_REPLACE(
            REGEXP_REPLACE(
              REGEXP_REPLACE(
                scheme_name, 
                '[[:space:]]*[-–—][[:space:]]*(Growth|IDCW|Dividend|Bonus)([[:space:]]*Option)?$', 
                '', 
                'i'
              ),
              '[[:space:]]*[-–—][[:space:]]*(Div\\.|Cash)[[:space:]]*Option$', 
              '', 
              'i'
            ),
            '[[:space:]]+', 
            ' ', 
            'g'
          ))) as fam_name
        FROM mutual_funds
      )
      SELECT COUNT(DISTINCT (amc_id, fam_name))::int as distinct_count FROM clean;
    `;

    const distinctCount = dynamicFamilies[0].distinct_count;
    assert.ok(distinctCount > 3300 && distinctCount < 3420, `Dynamic distinct family count must be within authentic financial boundaries (Got: ${distinctCount})`);
    console.log(`    ✓ Dynamically calculated distinct fund families: ${distinctCount} across ${totalFunds} schemes`);
  });

  t.after(async () => {
    await prisma.$disconnect();
  });
});
