const fs = require('fs');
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

const disclosuresDir = path.resolve(__dirname, '../data/verified-disclosures');

// Asset type detector matching excelParser.js
function detectAssetType(instrumentName, isin, ratingOrIndustry) {
  const name = (instrumentName || '').toLowerCase();
  const isinUpper = (isin || '').toUpperCase();
  const sector = (ratingOrIndustry || '').toLowerCase();

  if (
    name.includes('treps') ||
    name.includes('triparty') ||
    name.includes('reverse repo') ||
    name.includes('repo') ||
    name.includes('clearing corporation') ||
    name.includes('ccil') ||
    name.includes('cash margin') ||
    name.includes('net receivables') ||
    isinUpper.startsWith('SYN-') ||
    isinUpper.startsWith('TREPS')
  ) {
    return 'CASH_EQUIVALENT';
  }

  if (
    name.includes('tbill') ||
    name.includes('t-bill') ||
    name.includes('treasury bill') ||
    name.includes('government bond') ||
    name.includes('state development') ||
    name.includes('debenture') ||
    name.includes('ncd') ||
    name.includes('bonds') ||
    isinUpper.startsWith('IN00') ||
    (sector.includes('sovereign') && !name.includes('equity'))
  ) {
    return 'DEBT';
  }

  if (
    name.includes('etf') ||
    name.includes('gold') ||
    name.includes('silver') ||
    isinUpper.startsWith('INF')
  ) {
    return 'COMMODITY'; // or fund of funds
  }

  return 'EQUITY';
}

function auditSchemeParsing(schemeName, candidate) {
  console.log(`\n======================================================`);
  console.log(`AUDITING: ${candidate.schemeName} (${candidate.amfiCode})`);
  console.log(`File: ${candidate.file} | Sheet: ${candidate.sheet}`);
  console.log(`======================================================`);

  const filePath = path.join(disclosuresDir, candidate.file);
  const wb = xlsx.readFile(filePath);
  const sheet = wb.Sheets[candidate.sheet];
  const data = xlsx.utils.sheet_to_json(sheet, { header: 1 });

  const holdings = [];
  let reportedDate = '';

  for (let r = 0; r < data.length; r++) {
    const row = data[r] || [];
    const text0 = String(row[0] || '').trim();
    const text1 = String(row[1] || '').trim();
    const text2 = String(row[2] || '').trim();

    const fullRowText = row.map(c => String(c || '').trim()).join(' ');
    if (fullRowText.toLowerCase().includes('portfolio as on') || fullRowText.toLowerCase().includes('monthly portfolio statement as on')) {
      reportedDate = fullRowText;
    }

    // Determine row format based on file
    let isin = '';
    let name = '';
    let ratingOrIndustry = '';
    let quantity = 0;
    let marketValueLakhs = 0;
    let pctVal = 0;

    if (candidate.file.includes('groww')) {
      if (text1 && (text1.startsWith('IN') || text1.startsWith('SYN-'))) {
        isin = text1;
        name = text2;
        ratingOrIndustry = String(row[3] || '').trim();
        quantity = typeof row[4] === 'number' ? row[4] : parseFloat(String(row[4] || '0').replace(/,/g, ''));
        marketValueLakhs = typeof row[5] === 'number' ? row[5] : parseFloat(String(row[5] || '0').replace(/,/g, ''));
        pctVal = typeof row[6] === 'number' ? row[6] * 100 : parseFloat(String(row[6] || '0').replace(/%/g, '').replace(/,/g, ''));
      }
    } else if (candidate.file.includes('baroda')) {
      if (text2 && (text2.startsWith('IN') || text2.startsWith('SYN-'))) {
        isin = text2;
        name = text1;
        ratingOrIndustry = String(row[3] || '').trim();
        quantity = typeof row[4] === 'number' ? row[4] : parseFloat(String(row[4] || '0').replace(/,/g, ''));
        marketValueLakhs = typeof row[5] === 'number' ? row[5] : parseFloat(String(row[5] || '0').replace(/,/g, ''));
        pctVal = typeof row[6] === 'number' ? row[6] * 100 : parseFloat(String(row[6] || '0').replace(/%/g, '').replace(/,/g, ''));
      }
    } else if (candidate.file.includes('NIMF')) {
      if (text1 && (text1.startsWith('IN') || text1.startsWith('SYN-'))) {
        isin = text1;
        name = text2;
        ratingOrIndustry = String(row[3] || '').trim();
        quantity = typeof row[4] === 'number' ? row[4] : parseFloat(String(row[4] || '0').replace(/,/g, ''));
        marketValueLakhs = typeof row[5] === 'number' ? row[5] : parseFloat(String(row[5] || '0').replace(/,/g, ''));
        pctVal = typeof row[6] === 'number' ? row[6] * 100 : parseFloat(String(row[6] || '0').replace(/\$/g, '').replace(/%/g, '').replace(/,/g, ''));
      } else if (text1.toLowerCase().includes('triparty repo') || text2.toLowerCase().includes('triparty repo')) {
        isin = 'SYN-RBI-REV-REPO';
        name = text2 || 'Triparty Repo';
        ratingOrIndustry = 'Cash & Equivalents';
        quantity = 1;
        marketValueLakhs = typeof row[5] === 'number' ? row[5] : parseFloat(String(row[5] || '0').replace(/,/g, ''));
        pctVal = typeof row[6] === 'number' ? row[6] * 100 : parseFloat(String(row[6] || '0').replace(/%/g, '').replace(/,/g, ''));
      }
    }

    if (isin) {
      const assetType = detectAssetType(name, isin, ratingOrIndustry);
      holdings.push({
        isin,
        name,
        ratingOrIndustry,
        quantity,
        marketValueInr: marketValueLakhs * 100000,
        pct: pctVal,
        assetType
      });
    }
  }

  const sumPct = holdings.reduce((s, h) => s + (isNaN(h.pct) ? 0 : h.pct), 0);
  const sumMVal = holdings.reduce((s, h) => s + (isNaN(h.marketValueInr) ? 0 : h.marketValueInr), 0);
  const assetTypes = {};
  holdings.forEach(h => assetTypes[h.assetType] = (assetTypes[h.assetType] || 0) + 1);

  // Check duplicate ISINs
  const isinCounts = {};
  const duplicates = [];
  holdings.forEach(h => {
    isinCounts[h.isin] = (isinCounts[h.isin] || 0) + 1;
    if (isinCounts[h.isin] === 2) duplicates.push(h.isin);
  });

  console.log(`Reported Date String: "${reportedDate}"`);
  console.log(`Total Holdings Parsed: ${holdings.length}`);
  console.log(`Asset Breakdown:`, JSON.stringify(assetTypes));
  console.log(`Duplicate ISINs: ${duplicates.length > 0 ? duplicates.join(', ') : 'NONE (0)'}`);
  console.log(`Sum of Percentages: ${sumPct.toFixed(4)}%`);
  console.log(`Sum of Market Value: ₹${(sumMVal / 1e7).toFixed(2)} Cr (₹${sumMVal.toLocaleString('en-IN')})`);
  console.log(`First 2 Holdings:`, JSON.stringify(holdings.slice(0, 2), null, 2));
  console.log(`Last 2 Holdings:`, JSON.stringify(holdings.slice(-2), null, 2));

  return {
    ...candidate,
    holdingsCount: holdings.length,
    sumPct: sumPct.toFixed(4),
    sumMVal,
    assetTypes,
    duplicatesCount: duplicates.length
  };
}

async function main() {
  const candidates = [
    {
      amfiCode: '119133',
      schemeName: 'Groww Large Cap Fund',
      expectedIsin: 'INF666M01600',
      file: '78_groww_monthly_portfolio_2024_09.xlsx',
      sheet: 'IB01'
    },
    {
      amfiCode: '150212',
      schemeName: 'Baroda BNP Paribas Mid Cap Fund',
      expectedIsin: 'INF251K01HQ0',
      file: '69_baroda_bnpparibas_2024_09.xls',
      sheet: 'T0ME02'
    },
    {
      amfiCode: '118759',
      schemeName: 'Nippon India Pharma Fund',
      expectedIsin: 'INF204K01I50',
      file: 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls',
      sheet: 'PH'
    },
    {
      amfiCode: '118763',
      schemeName: 'Nippon India Power & Infra Fund',
      expectedIsin: 'INF204K01I92',
      file: 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls',
      sheet: 'PS'
    },
    {
      amfiCode: '118724',
      schemeName: 'Nippon India Consumption Fund',
      expectedIsin: 'INF204K01G52',
      file: 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls',
      sheet: 'ME'
    },
    {
      amfiCode: '118692',
      schemeName: 'Nippon India Focused Fund',
      expectedIsin: 'INF204K01F95',
      file: 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls',
      sheet: 'LE'
    },
    {
      amfiCode: '118784',
      schemeName: 'Nippon India Value Fund',
      expectedIsin: 'INF204K01K49',
      file: 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls',
      sheet: 'SE'
    }
  ];

  for (const c of candidates) {
    auditSchemeParsing(c.schemeName, c);
  }
}

main().catch(console.error).finally(() => prisma.$disconnect());
