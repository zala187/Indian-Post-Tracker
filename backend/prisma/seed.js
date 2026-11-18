// India Mutual Fund Portfolio & Holdings Tracker - Database Seed Script
// Task 1: Database Foundation - Demonstration Test Data
// NOTE: All records in this file are strictly DEMONSTRATION / TEST FIXTURES.

import { PrismaClient, AssetType } from '@prisma/client';

const prisma = new PrismaClient();

const DEMO_PORTFOLIO_MONTH = new Date('2026-09-30T00:00:00.000Z');

async function main() {
  console.log('------------------------------------------------------------');
  console.log('Starting Seed: India Mutual Fund Tracker (mf_tracker)');
  console.log('ENVIRONMENT: DEMONSTRATION FIXTURES FOR TASK 1');
  console.log('------------------------------------------------------------\n');

  // =========================================================================
  // 1. Seed AMCs (Asset Management Companies)
  // =========================================================================
  console.log('[1/5] Seeding AMCs...');
  const amcData = [
    {
      code: 'ppfas-mf',
      name: 'PPFAS Asset Management Pvt. Ltd.',
      websiteUrl: 'https://amc.ppfas.com',
    },
    {
      code: 'hdfc-mf',
      name: 'HDFC Asset Management Company Limited',
      websiteUrl: 'https://www.hdfcfund.com',
    },
    {
      code: 'nippon-mf',
      name: 'Nippon Life India Asset Management Limited',
      websiteUrl: 'https://mf.nipponindiaim.com',
    },
    {
      code: 'sbi-mf',
      name: 'SBI Funds Management Limited',
      websiteUrl: 'https://www.sbimf.com',
    },
    {
      code: 'mirae-mf',
      name: 'Mirae Asset Investment Managers (India) Pvt. Ltd.',
      websiteUrl: 'https://www.miraeassetmf.co.in',
    },
    {
      code: 'kotak-mf',
      name: 'Kotak Mahindra Asset Management Company Limited',
      websiteUrl: 'https://www.kotakmf.com',
    },
  ];

  const amcMap = new Map();
  for (const item of amcData) {
    const amc = await prisma.amc.upsert({
      where: { code: item.code },
      update: item,
      create: item,
    });
    amcMap.set(item.code, amc);
  }
  console.log(`✓ Inserted/Verified ${amcMap.size} AMCs.`);

  // =========================================================================
  // 2. Seed 30 Sample Securities across All 4 Asset Types:
  //    - Stocks (EQUITY): 14
  //    - Bonds & Debt Instruments (DEBT): 9
  //    - Cash Equivalents (CASH_EQUIVALENT): 4
  //    - Underlying Mutual Funds for FoF (MUTUAL_FUND_UNIT): 3
  // =========================================================================
  console.log('\n[2/5] Seeding 30 Sample Securities (Demonstration Data)...');
  const securitiesData = [
    // -----------------------------------------------------------------------
    // STOCKS (EQUITY) - 14 Securities
    // -----------------------------------------------------------------------
    {
      isin: 'INE040A01034',
      name: 'HDFC Bank Limited',
      ticker: 'HDFCBANK',
      assetType: AssetType.EQUITY,
      sector: 'Financial Services',
      marketCapCategory: 'Large Cap',
      issuer: 'HDFC Bank Limited',
    },
    {
      isin: 'INE002A01018',
      name: 'Reliance Industries Limited',
      ticker: 'RELIANCE',
      assetType: AssetType.EQUITY,
      sector: 'Oil, Gas & Consumable Fuels',
      marketCapCategory: 'Large Cap',
      issuer: 'Reliance Industries Limited',
    },
    {
      isin: 'INE090A01021',
      name: 'ICICI Bank Limited',
      ticker: 'ICICIBANK',
      assetType: AssetType.EQUITY,
      sector: 'Financial Services',
      marketCapCategory: 'Large Cap',
      issuer: 'ICICI Bank Limited',
    },
    {
      isin: 'INE009A01021',
      name: 'Infosys Limited',
      ticker: 'INFY',
      assetType: AssetType.EQUITY,
      sector: 'Information Technology',
      marketCapCategory: 'Large Cap',
      issuer: 'Infosys Limited',
    },
    {
      isin: 'INE467B01029',
      name: 'Tata Consultancy Services Limited',
      ticker: 'TCS',
      assetType: AssetType.EQUITY,
      sector: 'Information Technology',
      marketCapCategory: 'Large Cap',
      issuer: 'Tata Consultancy Services Limited',
    },
    {
      isin: 'INE154A01025',
      name: 'ITC Limited',
      ticker: 'ITC',
      assetType: AssetType.EQUITY,
      sector: 'Fast Moving Consumer Goods',
      marketCapCategory: 'Large Cap',
      issuer: 'ITC Limited',
    },
    {
      isin: 'INE018A01030',
      name: 'Larsen & Toubro Limited',
      ticker: 'LT',
      assetType: AssetType.EQUITY,
      sector: 'Construction',
      marketCapCategory: 'Large Cap',
      issuer: 'Larsen & Toubro Limited',
    },
    {
      isin: 'INE397D01024',
      name: 'Bharti Airtel Limited',
      ticker: 'BHARTIARTL',
      assetType: AssetType.EQUITY,
      sector: 'Telecommunication',
      marketCapCategory: 'Large Cap',
      issuer: 'Bharti Airtel Limited',
    },
    {
      isin: 'INE238A01034',
      name: 'Axis Bank Limited',
      ticker: 'AXISBANK',
      assetType: AssetType.EQUITY,
      sector: 'Financial Services',
      marketCapCategory: 'Large Cap',
      issuer: 'Axis Bank Limited',
    },
    {
      isin: 'INE296A01024',
      name: 'Bajaj Finance Limited',
      ticker: 'BAJFINANCE',
      assetType: AssetType.EQUITY,
      sector: 'Financial Services',
      marketCapCategory: 'Large Cap',
      issuer: 'Bajaj Finance Limited',
    },
    {
      isin: 'INE935N01020',
      name: 'Dixon Technologies (India) Limited',
      ticker: 'DIXON',
      assetType: AssetType.EQUITY,
      sector: 'Consumer Durables',
      marketCapCategory: 'Mid Cap',
      issuer: 'Dixon Technologies (India) Limited',
    },
    {
      isin: 'INE974X01010',
      name: 'Tube Investments of India Limited',
      ticker: 'TIINDIA',
      assetType: AssetType.EQUITY,
      sector: 'Auto Components',
      marketCapCategory: 'Mid Cap',
      issuer: 'Tube Investments of India Limited',
    },
    {
      isin: 'INE120A01034',
      name: 'Carborundum Universal Limited',
      ticker: 'CARBORUNIV',
      assetType: AssetType.EQUITY,
      sector: 'Capital Goods',
      marketCapCategory: 'Mid Cap',
      issuer: 'Carborundum Universal Limited',
    },
    {
      isin: 'INE04I401011',
      name: 'KPIT Technologies Limited',
      ticker: 'KPITTECH',
      assetType: AssetType.EQUITY,
      sector: 'Information Technology',
      marketCapCategory: 'Small Cap',
      issuer: 'KPIT Technologies Limited',
    },

    // -----------------------------------------------------------------------
    // BONDS & DEBT INSTRUMENTS (DEBT) - 9 Securities
    // -----------------------------------------------------------------------
    {
      isin: 'IN0020230085',
      name: '7.18% Government of India Sovereign Bond 2033',
      ticker: '718GS2033',
      assetType: AssetType.DEBT,
      sector: 'Sovereign',
      creditRating: 'SOVEREIGN',
      issuer: 'Government of India',
      couponRate: 7.18,
      maturityDate: new Date('2033-08-14T00:00:00.000Z'),
    },
    {
      isin: 'IN0020240019',
      name: '7.10% Government of India Sovereign Bond 2034',
      ticker: '710GS2034',
      assetType: AssetType.DEBT,
      sector: 'Sovereign',
      creditRating: 'SOVEREIGN',
      issuer: 'Government of India',
      couponRate: 7.10,
      maturityDate: new Date('2034-04-08T00:00:00.000Z'),
    },
    {
      isin: 'IN002024X025',
      name: '91-Day Treasury Bill GOI 2026',
      ticker: '91DTB2026',
      assetType: AssetType.DEBT,
      sector: 'Sovereign',
      creditRating: 'SOVEREIGN',
      issuer: 'Reserve Bank of India / GOI',
      couponRate: 0.00,
      maturityDate: new Date('2026-11-20T00:00:00.000Z'),
    },
    {
      isin: 'IN002024Y024',
      name: '182-Day Treasury Bill GOI 2026',
      ticker: '182DTB2026',
      assetType: AssetType.DEBT,
      sector: 'Sovereign',
      creditRating: 'SOVEREIGN',
      issuer: 'Reserve Bank of India / GOI',
      couponRate: 0.00,
      maturityDate: new Date('2026-12-15T00:00:00.000Z'),
    },
    {
      isin: 'INE261F08DV6',
      name: '7.85% NABARD Corporate Bond 2028',
      ticker: 'NABARD28',
      assetType: AssetType.DEBT,
      sector: 'Financial Institutions',
      creditRating: 'CRISIL AAA',
      issuer: 'National Bank for Agriculture and Rural Development',
      couponRate: 7.85,
      maturityDate: new Date('2028-05-18T00:00:00.000Z'),
    },
    {
      isin: 'INE020B08EU2',
      name: '7.60% REC Limited NCD 2029',
      ticker: 'REC29',
      assetType: AssetType.DEBT,
      sector: 'Financial Services',
      creditRating: 'CRISIL AAA',
      issuer: 'REC Limited',
      couponRate: 7.60,
      maturityDate: new Date('2029-06-25T00:00:00.000Z'),
    },
    {
      isin: 'INE040A08476',
      name: '7.75% HDFC Bank Tier-II Subordinated Bond 2034',
      ticker: 'HDFCBON34',
      assetType: AssetType.DEBT,
      sector: 'Financial Services',
      creditRating: 'CRISIL AAA',
      issuer: 'HDFC Bank Limited',
      couponRate: 7.75,
      maturityDate: new Date('2034-09-12T00:00:00.000Z'),
    },
    {
      isin: 'INE134E08MW5',
      name: '7.55% Power Finance Corporation Bond 2031',
      ticker: 'PFC31',
      assetType: AssetType.DEBT,
      sector: 'Financial Services',
      creditRating: 'CRISIL AAA',
      issuer: 'Power Finance Corporation Limited',
      couponRate: 7.55,
      maturityDate: new Date('2031-10-15T00:00:00.000Z'),
    },
    {
      isin: 'INE115A07PR9',
      name: '7.90% LIC Housing Finance Debenture 2027',
      ticker: 'LICHSG27',
      assetType: AssetType.DEBT,
      sector: 'Housing Finance',
      creditRating: 'CRISIL AAA',
      issuer: 'LIC Housing Finance Limited',
      couponRate: 7.90,
      maturityDate: new Date('2027-03-24T00:00:00.000Z'),
    },

    // -----------------------------------------------------------------------
    // CASH & CASH EQUIVALENTS (CASH_EQUIVALENT) - 4 Securities
    // -----------------------------------------------------------------------
    {
      isin: 'SYN-TREPS-MKT',
      name: 'Triparty Repo (TREPS) Overnight Collateralized Lending',
      ticker: 'TREPS',
      assetType: AssetType.CASH_EQUIVALENT,
      sector: 'Cash & Cash Equivalents',
      creditRating: 'SOVEREIGN',
      issuer: 'Clearing Corporation of India Limited (CCIL)',
    },
    {
      isin: 'SYN-NET-RECEIVABLES',
      name: 'Net Current Assets, Receivables and Payables',
      ticker: 'NET-ASSETS',
      assetType: AssetType.CASH_EQUIVALENT,
      sector: 'Cash & Cash Equivalents',
      issuer: 'Scheme Settlement Accounts',
    },
    {
      isin: 'SYN-RBI-REV-REPO',
      name: 'Reserve Bank of India Overnight Reverse Repo Facility',
      ticker: 'REV-REPO',
      assetType: AssetType.CASH_EQUIVALENT,
      sector: 'Cash & Cash Equivalents',
      creditRating: 'SOVEREIGN',
      issuer: 'Reserve Bank of India',
    },
    {
      isin: 'SYN-BANK-FD-COLLATERAL',
      name: 'Scheduled Commercial Bank 90-Day Fixed Deposit Collateral',
      ticker: 'BANK-FD',
      assetType: AssetType.CASH_EQUIVALENT,
      sector: 'Cash & Cash Equivalents',
      creditRating: 'CRISIL AAA',
      issuer: 'HDFC Bank / ICICI Bank Consortium',
    },

    // -----------------------------------------------------------------------
    // UNDERLYING MUTUAL FUNDS (FoF) (MUTUAL_FUND_UNIT) - 3 Securities
    // -----------------------------------------------------------------------
    {
      isin: 'INF179K01131',
      name: 'HDFC Short Term Debt Fund - Direct Plan - Growth',
      ticker: 'HDFC-ST-DEBT',
      assetType: AssetType.MUTUAL_FUND_UNIT,
      sector: 'Mutual Fund Units - Debt',
      issuer: 'HDFC Asset Management Company Limited',
    },
    {
      isin: 'INF204K01844',
      name: 'Nippon India Arbitrage Fund - Direct Plan - Growth',
      ticker: 'NIPPON-ARB',
      assetType: AssetType.MUTUAL_FUND_UNIT,
      sector: 'Mutual Fund Units - Hybrid',
      issuer: 'Nippon Life India Asset Management Limited',
    },
    {
      isin: 'INF200K01UT3',
      name: 'SBI Liquid Fund - Direct Plan - Growth',
      ticker: 'SBI-LIQUID',
      assetType: AssetType.MUTUAL_FUND_UNIT,
      sector: 'Mutual Fund Units - Liquid',
      issuer: 'SBI Funds Management Limited',
    },
  ];

  const securityMap = new Map();
  for (const item of securitiesData) {
    const sec = await prisma.security.upsert({
      where: { isin: item.isin },
      update: item,
      create: item,
    });
    securityMap.set(item.isin, sec);
  }
  console.log(`✓ Inserted/Verified ${securityMap.size} Sample Securities (Target: 30).`);

  // =========================================================================
  // 3. Seed 6 Sample Indian Mutual Funds
  // =========================================================================
  console.log('\n[3/5] Seeding 6 Sample Mutual Funds (Demonstration Data)...');
  const fundsData = [
    {
      amcCode: 'ppfas-mf',
      schemeCode: '122639',
      isin: 'INF879001027',
      schemeName: 'Parag Parikh Flexi Cap Fund - Direct Plan - Growth [DEMO FIXTURE]',
      category: 'Flexi Cap Fund',
      planType: 'Direct',
      optionType: 'Growth',
      aumCrores: 78540.50,
      expenseRatio: 0.62,
      latestNav: 84.1520,
      navDate: new Date('2026-10-31T00:00:00.000Z'),
      fundManager: 'Rajeev Thakkar, Raunak Onkar, Raj Mehta',
      benchmark: 'NIFTY 500 TRI',
      exitLoad: '2% if redeemed within 365 days; 1% between 366 and 730 days; Nil after 730 days.',
      riskLevel: 'Very High',
      turnoverRatio: 28.50,
      isFoF: false,
    },
    {
      amcCode: 'hdfc-mf',
      schemeCode: '118989',
      isin: 'INF179K01BE2',
      schemeName: 'HDFC Top 100 Fund - Direct Plan - Growth [DEMO FIXTURE]',
      category: 'Large Cap Fund',
      planType: 'Direct',
      optionType: 'Growth',
      aumCrores: 35420.25,
      expenseRatio: 0.95,
      latestNav: 1045.3200,
      navDate: new Date('2026-10-31T00:00:00.000Z'),
      fundManager: 'Rahul Baijal',
      benchmark: 'NIFTY 100 TRI',
      exitLoad: '1% if redeemed within 30 days; Nil after 30 days.',
      riskLevel: 'Very High',
      turnoverRatio: 42.10,
      isFoF: false,
    },
    {
      amcCode: 'nippon-mf',
      schemeCode: '118778',
      isin: 'INF204K01T27',
      schemeName: 'Nippon India Small Cap Fund - Direct Plan - Growth [DEMO FIXTURE]',
      category: 'Small Cap Fund',
      planType: 'Direct',
      optionType: 'Growth',
      aumCrores: 58920.80,
      expenseRatio: 0.68,
      latestNav: 172.4500,
      navDate: new Date('2026-10-31T00:00:00.000Z'),
      fundManager: 'Samir Rachh',
      benchmark: 'NIFTY Smallcap 250 TRI',
      exitLoad: '1% if redeemed within 30 days; Nil after 30 days.',
      riskLevel: 'Very High',
      turnoverRatio: 35.80,
      isFoF: false,
    },
    {
      amcCode: 'sbi-mf',
      schemeCode: '145892',
      isin: 'INF200K01VU5',
      schemeName: 'SBI Corporate Bond Fund - Direct Plan - Growth [DEMO FIXTURE]',
      category: 'Corporate Bond Fund',
      planType: 'Direct',
      optionType: 'Growth',
      aumCrores: 22150.10,
      expenseRatio: 0.35,
      latestNav: 42.8540,
      navDate: new Date('2026-10-31T00:00:00.000Z'),
      fundManager: 'Rajeev Radhakrishnan',
      benchmark: 'NIFTY Corporate Bond Index B-III',
      exitLoad: 'Nil.',
      riskLevel: 'Moderate',
      turnoverRatio: 72.40,
      isFoF: false,
    },
    {
      amcCode: 'mirae-mf',
      schemeCode: '145552',
      isin: 'INF769K01HI5',
      schemeName: 'Mirae Asset Liquid Fund - Direct Plan - Growth [DEMO FIXTURE]',
      category: 'Liquid Fund',
      planType: 'Direct',
      optionType: 'Growth',
      aumCrores: 14200.00,
      expenseRatio: 0.18,
      latestNav: 2680.1250,
      navDate: new Date('2026-10-31T00:00:00.000Z'),
      fundManager: 'Mahendra Jajoo, Abhishek Soni',
      benchmark: 'NIFTY Liquid Index A-I',
      exitLoad: 'Graduated exit load from Day 1 (0.0070%) to Day 6 (0.0045%); Nil after Day 7.',
      riskLevel: 'Low to Moderate',
      turnoverRatio: 125.00,
      isFoF: false,
    },
    {
      amcCode: 'kotak-mf',
      schemeCode: '119280',
      isin: 'INF174K01726',
      schemeName: 'Kotak Multi Asset Allocator Fund of Funds - Direct - Growth [DEMO FIXTURE]',
      category: 'Fund of Funds - Domestic',
      planType: 'Direct',
      optionType: 'Growth',
      aumCrores: 5410.60,
      expenseRatio: 0.45,
      latestNav: 68.4210,
      navDate: new Date('2026-10-31T00:00:00.000Z'),
      fundManager: 'Devender Singhal, Abhishek Bisen',
      benchmark: 'NIFTY 500 TRI (65%) + NIFTY Composite Debt Index (25%) + Domestic Gold (10%)',
      exitLoad: '1% if redeemed within 1 year; Nil after 1 year.',
      riskLevel: 'High',
      turnoverRatio: 18.20,
      isFoF: true, // Fund of Funds
    },
  ];

  const fundMap = new Map();
  for (const fund of fundsData) {
    const amc = amcMap.get(fund.amcCode);
    const { amcCode, ...createFields } = fund;
    const upserted = await prisma.mutualFund.upsert({
      where: { schemeCode: fund.schemeCode },
      update: {
        ...createFields,
        amcId: amc.id,
      },
      create: {
        ...createFields,
        amcId: amc.id,
      },
    });
    fundMap.set(fund.schemeCode, upserted);
  }
  console.log(`✓ Inserted/Verified ${fundMap.size} Sample Mutual Funds (Target: 6).`);

  // =========================================================================
  // 4. Seed Monthly Holdings for each of the 6 Funds
  //    Portfolio Month: 2026-09-30
  // =========================================================================
  console.log('\n[4/5] Seeding Monthly Holdings for 2026-09-30 Disclosures...');

  // Helper definition of holdings per fund
  const holdingsDefinition = [
    // -----------------------------------------------------------------------
    // Fund 1: Parag Parikh Flexi Cap Fund (122639)
    // -----------------------------------------------------------------------
    {
      schemeCode: '122639',
      holdings: [
        { isin: 'INE040A01034', qty: 38500000, marketVal: 65450000000, pct: 8.333 }, // HDFC Bank
        { isin: 'INE090A01021', qty: 45200000, marketVal: 56500000000, pct: 7.194 }, // ICICI Bank
        { isin: 'INE009A01021', qty: 28400000, marketVal: 51120000000, pct: 6.509 }, // Infosys
        { isin: 'INE154A01025', qty: 92000000, marketVal: 44160000000, pct: 5.623 }, // ITC
        { isin: 'INE238A01034', qty: 31000000, marketVal: 35650000000, pct: 4.539 }, // Axis Bank
        { isin: 'INE935N01020', qty: 2150000,  marketVal: 27950000000, pct: 3.559 }, // Dixon Tech
        { isin: 'IN0020230085', qty: 150000000,marketVal: 151500000000,pct: 19.289 }, // 7.18% GOI 2033
        { isin: 'SYN-TREPS-MKT', qty: null,     marketVal: 295000000000,pct: 37.561 }, // TREPS Collateral
        { isin: 'SYN-NET-RECEIVABLES', qty: null, marketVal: 58525000000, pct: 7.452 }, // Net Receivables
      ],
    },

    // -----------------------------------------------------------------------
    // Fund 2: HDFC Top 100 Fund (118989)
    // -----------------------------------------------------------------------
    {
      schemeCode: '118989',
      holdings: [
        { isin: 'INE040A01034', qty: 20500000, marketVal: 34850000000, pct: 9.839 }, // HDFC Bank
        { isin: 'INE002A01018', qty: 11200000, marketVal: 32480000000, pct: 9.170 }, // Reliance
        { isin: 'INE090A01021', qty: 24500000, marketVal: 30625000000, pct: 8.646 }, // ICICI Bank
        { isin: 'INE009A01021', qty: 15200000, marketVal: 27360000000, pct: 7.724 }, // Infosys
        { isin: 'INE467B01029', qty: 5800000,  marketVal: 24360000000, pct: 6.877 }, // TCS
        { isin: 'INE018A01030', qty: 6100000,  marketVal: 21960000000, pct: 6.200 }, // L&T
        { isin: 'INE397D01024', qty: 12800000, marketVal: 20480000000, pct: 5.782 }, // Bharti Airtel
        { isin: 'INE238A01034', qty: 14500000, marketVal: 16675000000, pct: 4.708 }, // Axis Bank
        { isin: 'INE296A01024', qty: 2200000,  marketVal: 15400000000, pct: 4.348 }, // Bajaj Finance
        { isin: 'SYN-TREPS-MKT', qty: null,     marketVal: 115000000000,pct: 32.467 }, // TREPS
        { isin: 'SYN-NET-RECEIVABLES', qty: null, marketVal: 14937500000, pct: 4.217 }, // Net Receivables
      ],
    },

    // -----------------------------------------------------------------------
    // Fund 3: Nippon India Small Cap Fund (118778)
    // -----------------------------------------------------------------------
    {
      schemeCode: '118778',
      holdings: [
        { isin: 'INE04I401011', qty: 18500000, marketVal: 29600000000, pct: 5.024 }, // KPIT Tech
        { isin: 'INE974X01010', qty: 7200000,  marketVal: 25200000000, pct: 4.277 }, // Tube Investments
        { isin: 'INE120A01034', qty: 14500000, marketVal: 21750000000, pct: 3.691 }, // Carborundum Univ
        { isin: 'INE935N01020', qty: 1500000,  marketVal: 19500000000, pct: 3.310 }, // Dixon Tech
        { isin: 'INE238A01034', qty: 12000000, marketVal: 13800000000, pct: 2.342 }, // Axis Bank
        { isin: 'SYN-TREPS-MKT', qty: null,     marketVal: 420000000000,pct: 71.282 }, // TREPS
        { isin: 'SYN-NET-RECEIVABLES', qty: null, marketVal: 59358000000, pct: 10.074 }, // Net Receivables
      ],
    },

    // -----------------------------------------------------------------------
    // Fund 4: SBI Corporate Bond Fund (145892)
    // -----------------------------------------------------------------------
    {
      schemeCode: '145892',
      holdings: [
        { isin: 'IN0020230085', qty: 35000000, marketVal: 35350000000, pct: 15.959 }, // GOI 7.18% 2033
        { isin: 'IN0020240019', qty: 30000000, marketVal: 30150000000, pct: 13.612 }, // GOI 7.10% 2034
        { isin: 'INE261F08DV6', qty: 25000000, marketVal: 25500000000, pct: 11.512 }, // NABARD 7.85%
        { isin: 'INE020B08EU2', qty: 22000000, marketVal: 22440000000, pct: 10.131 }, // REC Ltd 7.60%
        { isin: 'INE040A08476', qty: 20000000, marketVal: 20400000000, pct: 9.210 },  // HDFC Bank Tier-II
        { isin: 'INE134E08MW5', qty: 18000000, marketVal: 18360000000, pct: 8.289 },  // PFC 7.55%
        { isin: 'INE115A07PR9', qty: 15000000, marketVal: 15300000000, pct: 6.907 },  // LIC Housing 7.90%
        { isin: 'SYN-TREPS-MKT', qty: null,     marketVal: 48000000000, pct: 21.670 }, // TREPS
        { isin: 'SYN-NET-RECEIVABLES', qty: null, marketVal: 6001000000,  pct: 2.709 },  // Net Receivables
      ],
    },

    // -----------------------------------------------------------------------
    // Fund 5: Mirae Asset Liquid Fund (145552)
    // -----------------------------------------------------------------------
    {
      schemeCode: '145552',
      holdings: [
        { isin: 'IN002024X025', qty: 35000000, marketVal: 34650000000, pct: 24.401 }, // 91-Day T-Bill
        { isin: 'IN002024Y024', qty: 25000000, marketVal: 24500000000, pct: 17.254 }, // 182-Day T-Bill
        { isin: 'SYN-RBI-REV-REPO', qty: null,  marketVal: 32000000000, pct: 22.535 }, // RBI Reverse Repo
        { isin: 'SYN-TREPS-MKT', qty: null,     marketVal: 28000000000, pct: 19.718 }, // TREPS
        { isin: 'SYN-BANK-FD-COLLATERAL', qty: null, marketVal: 18000000000, pct: 12.676 }, // Bank FD
        { isin: 'SYN-NET-RECEIVABLES', qty: null, marketVal: 4850000000, pct: 3.415 },  // Net Receivables
      ],
    },

    // -----------------------------------------------------------------------
    // Fund 6: Kotak Multi Asset Allocator FoF (119280 - Fund of Funds)
    // -----------------------------------------------------------------------
    {
      schemeCode: '119280',
      holdings: [
        { isin: 'INF179K01131', qty: 32000000, marketVal: 15680000000, pct: 28.980 }, // HDFC Short Term Debt
        { isin: 'INF204K01844', qty: 45000000, marketVal: 12150000000, pct: 22.456 }, // Nippon Arbitrage
        { isin: 'INF200K01UT3', qty: 250000,   marketVal: 9500000000,  pct: 17.558 }, // SBI Liquid Fund
        { isin: 'INE040A01034', qty: 2500000,  marketVal: 4250000000,  pct: 7.855 },  // HDFC Bank Direct Eq
        { isin: 'INE002A01018', qty: 1200000,  marketVal: 3480000000,  pct: 6.432 },  // Reliance Direct Eq
        { isin: 'IN0020230085', qty: 4000000,  marketVal: 4040000000,  pct: 7.467 },  // GOI 7.18% 2033
        { isin: 'SYN-TREPS-MKT', qty: null,     marketVal: 3800000000,  pct: 7.023 },  // TREPS
        { isin: 'SYN-NET-RECEIVABLES', qty: null, marketVal: 1206000000,  pct: 2.229 },  // Net Receivables
      ],
    },
  ];

  let totalHoldingsCount = 0;

  for (const group of holdingsDefinition) {
    const fund = fundMap.get(group.schemeCode);

    for (const h of group.holdings) {
      const sec = securityMap.get(h.isin);
      await prisma.fundHolding.upsert({
        where: {
          unique_fund_security_month: {
            mutualFundId: fund.id,
            securityId: sec.id,
            portfolioMonth: DEMO_PORTFOLIO_MONTH,
          },
        },
        update: {
          quantity: h.qty !== null ? h.qty : null,
          marketValueInInr: h.marketVal,
          percentageOfNav: h.pct,
        },
        create: {
          mutualFundId: fund.id,
          securityId: sec.id,
          portfolioMonth: DEMO_PORTFOLIO_MONTH,
          quantity: h.qty !== null ? h.qty : null,
          marketValueInInr: h.marketVal,
          percentageOfNav: h.pct,
        },
      });
      totalHoldingsCount++;
    }
  }
  console.log(`✓ Inserted/Verified ${totalHoldingsCount} Fund Holdings across 6 Funds.`);

  // =========================================================================
  // 5. Seed Batch Sync Logs
  // =========================================================================
  console.log('\n[5/5] Seeding Batch Sync Logs...');
  for (const fund of fundMap.values()) {
    const existingLog = await prisma.batchSyncLog.findFirst({
      where: {
        mutualFundId: fund.id,
        portfolioMonth: DEMO_PORTFOLIO_MONTH,
        syncType: 'MONTHLY_HOLDINGS',
      },
    });

    if (!existingLog) {
      await prisma.batchSyncLog.create({
        data: {
          mutualFundId: fund.id,
          portfolioMonth: DEMO_PORTFOLIO_MONTH,
          syncType: 'MONTHLY_HOLDINGS',
          status: 'SUCCESS',
          recordsProcessed: holdingsDefinition.find(h => h.schemeCode === fund.schemeCode)?.holdings.length || 0,
          source: 'DEMO_SEED_FIXTURES',
          startedAt: new Date('2026-10-01T04:00:00.000Z'),
          completedAt: new Date('2026-10-01T04:00:02.500Z'),
          executionTimeMs: 2500,
        },
      });
    }
  }
  console.log('✓ Seeded Batch Sync Logs for monthly portfolio disclosures.');

  console.log('\n============================================================');
  console.log('Seed execution completed successfully!');
  console.log('Summary of Demonstration Data:');
  console.log(` - AMCs: ${amcMap.size}`);
  console.log(` - Mutual Funds: ${fundMap.size}`);
  console.log(` - Securities: ${securityMap.size}`);
  console.log(` - Fund Holdings: ${totalHoldingsCount}`);
  console.log('============================================================');
}

main()
  .catch((e) => {
    console.error('Error during seed execution:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
