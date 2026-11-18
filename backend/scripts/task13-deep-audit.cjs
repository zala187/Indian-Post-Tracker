const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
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

function getSha256(filePath) {
  return crypto.createHash('sha256').update(fs.readFileSync(filePath)).digest('hex').toUpperCase();
}

function parseGrowwLargeCap() {
  const filePath = path.join(disclosuresDir, '78_groww_monthly_portfolio_2024_09.xlsx');
  const wb = xlsx.readFile(filePath);
  const sheet = wb.Sheets['IB01'];
  const data = xlsx.utils.sheet_to_json(sheet, { header: 1 });

  let portfolioDate = '';
  const holdings = [];
  let currentSection = '';

  for (let r = 0; r < data.length; r++) {
    const row = data[r] || [];
    const text0 = String(row[0] || '').trim();
    const text1 = String(row[1] || '').trim();
    const text2 = String(row[2] || '').trim();

    if (text1.toLowerCase().includes('portfolio as on')) {
      portfolioDate = text1;
    }

    // Section headers
    if (text2 && !row[1] && !row[3] && !row[4]) {
      currentSection = text2;
      continue;
    }

    // Check if row has ISIN
    const isinCandidate = text1;
    if (isinCandidate && (isinCandidate.startsWith('IN') || isinCandidate.startsWith('INE') || isinCandidate.startsWith('INF'))) {
      const isin = isinCandidate;
      const instrumentName = String(row[2] || '').trim();
      const ratingOrIndustry = String(row[3] || '').trim();
      const quantity = typeof row[4] === 'number' ? row[4] : parseFloat(String(row[4] || '0').replace(/,/g, ''));
      const marketValueLakhs = typeof row[5] === 'number' ? row[5] : parseFloat(String(row[5] || '0').replace(/,/g, ''));
      const pctVal = typeof row[6] === 'number' ? row[6] : parseFloat(String(row[6] || '0').replace(/,/g, ''));

      holdings.push({
        isin,
        name: instrumentName,
        ratingOrIndustry,
        quantity,
        marketValueLakhs,
        marketValueInr: marketValueLakhs * 100000,
        pct: pctVal * 100, // decimal to percentage
        rawPct: pctVal,
        section: currentSection
      });
    }
  }

  const sumPct = holdings.reduce((s, h) => s + h.pct, 0);
  const sumMVal = holdings.reduce((s, h) => s + h.marketValueInr, 0);

  return {
    schemeName: 'Groww Large Cap Fund',
    file: '78_groww_monthly_portfolio_2024_09.xlsx',
    sha256: getSha256(filePath),
    sheet: 'IB01',
    portfolioDate,
    totalHoldings: holdings.length,
    sumPct: sumPct.toFixed(4) + '%',
    sumMValInr: sumMVal,
    sample: holdings.slice(0, 3)
  };
}

function parseBarodaMidCap() {
  const filePath = path.join(disclosuresDir, '69_baroda_bnpparibas_2024_09.xls');
  const wb = xlsx.readFile(filePath);
  const sheet = wb.Sheets['T0ME02'];
  const data = xlsx.utils.sheet_to_json(sheet, { header: 1 });

  let portfolioDate = '';
  const holdings = [];

  for (let r = 0; r < data.length; r++) {
    const row = data[r] || [];
    const text1 = String(row[1] || '').trim();
    const text2 = String(row[2] || '').trim();

    if (text1.toLowerCase().includes('monthly portfolio statement as on')) {
      portfolioDate = text1;
    }

    const isinCandidate = text2;
    if (isinCandidate && (isinCandidate.startsWith('IN') || isinCandidate.startsWith('INE') || isinCandidate.startsWith('INF'))) {
      const isin = isinCandidate;
      const instrumentName = String(row[1] || '').trim();
      const ratingOrIndustry = String(row[3] || '').trim();
      const quantity = typeof row[4] === 'number' ? row[4] : parseFloat(String(row[4] || '0').replace(/,/g, ''));
      const marketValueLakhs = typeof row[5] === 'number' ? row[5] : parseFloat(String(row[5] || '0').replace(/,/g, ''));
      const pctVal = typeof row[6] === 'number' ? row[6] : parseFloat(String(row[6] || '0').replace(/,/g, ''));

      holdings.push({
        isin,
        name: instrumentName,
        ratingOrIndustry,
        quantity,
        marketValueLakhs,
        marketValueInr: marketValueLakhs * 100000,
        pct: pctVal * 100, // decimal to percentage
        rawPct: pctVal
      });
    }
  }

  const sumPct = holdings.reduce((s, h) => s + h.pct, 0);
  const sumMVal = holdings.reduce((s, h) => s + h.marketValueInr, 0);

  return {
    schemeName: 'Baroda BNP Paribas Mid Cap Fund',
    file: '69_baroda_bnpparibas_2024_09.xls',
    sha256: getSha256(filePath),
    sheet: 'T0ME02',
    portfolioDate,
    totalHoldings: holdings.length,
    sumPct: sumPct.toFixed(4) + '%',
    sumMValInr: sumMVal,
    sample: holdings.slice(0, 3)
  };
}

function parseNipponSheet(sheetName, expectedSchemeName) {
  const filePath = path.join(disclosuresDir, 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls');
  const wb = xlsx.readFile(filePath);
  const sheet = wb.Sheets[sheetName];
  const data = xlsx.utils.sheet_to_json(sheet, { header: 1 });

  let portfolioDate = '';
  const holdings = [];

  for (let r = 0; r < data.length; r++) {
    const row = data[r] || [];
    const text1 = String(row[1] || '').trim();

    if (text1.toLowerCase().includes('monthly portfolio statement as on')) {
      portfolioDate = text1;
    }

    const isinCandidate = text1;
    if (isinCandidate && (isinCandidate.startsWith('IN') || isinCandidate.startsWith('INE') || isinCandidate.startsWith('INF') || isinCandidate.startsWith('SYN-'))) {
      const isin = isinCandidate;
      const instrumentName = String(row[2] || '').trim();
      const ratingOrIndustry = String(row[3] || '').trim();
      const quantity = typeof row[4] === 'number' ? row[4] : parseFloat(String(row[4] || '0').replace(/,/g, ''));
      const marketValueLakhs = typeof row[5] === 'number' ? row[5] : parseFloat(String(row[5] || '0').replace(/,/g, ''));
      const pctVal = typeof row[6] === 'number' ? row[6] : parseFloat(String(row[6] || '0').replace(/,/g, ''));

      holdings.push({
        isin,
        name: instrumentName,
        ratingOrIndustry,
        quantity,
        marketValueLakhs,
        marketValueInr: marketValueLakhs * 100000,
        pct: pctVal * 100, // decimal to percentage
        rawPct: pctVal
      });
    } else if (text1.toLowerCase().includes('triparty repo') || String(row[2] || '').toLowerCase().includes('triparty repo')) {
      // Cash/Repo row
      const isin = 'SYN-RBI-REV-REPO';
      const instrumentName = String(row[2] || 'Triparty Repo').trim();
      const ratingOrIndustry = 'Cash & Equivalents';
      const quantity = 1;
      const marketValueLakhs = typeof row[5] === 'number' ? row[5] : parseFloat(String(row[5] || '0').replace(/,/g, ''));
      const pctVal = typeof row[6] === 'number' ? row[6] : parseFloat(String(row[6] || '0').replace(/,/g, ''));
      holdings.push({
        isin,
        name: instrumentName,
        ratingOrIndustry,
        quantity,
        marketValueLakhs,
        marketValueInr: marketValueLakhs * 100000,
        pct: pctVal * 100,
        rawPct: pctVal
      });
    }
  }

  const sumPct = holdings.reduce((s, h) => s + h.pct, 0);
  const sumMVal = holdings.reduce((s, h) => s + h.marketValueInr, 0);

  return {
    schemeName: expectedSchemeName,
    file: 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls',
    sha256: getSha256(filePath),
    sheet: sheetName,
    portfolioDate,
    totalHoldings: holdings.length,
    sumPct: sumPct.toFixed(4) + '%',
    sumMValInr: sumMVal,
    sample: holdings.slice(0, 3)
  };
}

async function main() {
  console.log('=== CANDIDATE PARSER DEEP AUDIT ===\n');

  console.log('1. Groww Large Cap Fund:');
  const groww = parseGrowwLargeCap();
  console.log(JSON.stringify(groww, null, 2));

  console.log('\n2. Baroda BNP Paribas Mid Cap Fund:');
  const baroda = parseBarodaMidCap();
  console.log(JSON.stringify(baroda, null, 2));

  const nipponList = [
    { sheet: 'PH', name: 'Nippon India Pharma Fund' },
    { sheet: 'PS', name: 'Nippon India Power & Infra Fund' },
    { sheet: 'ME', name: 'Nippon India Consumption Fund' },
    { sheet: 'SE', name: 'Nippon India Value Fund' },
    { sheet: 'LE', name: 'Nippon India Focused Fund' }
  ];

  for (const n of nipponList) {
    console.log(`\nNippon Sheet [${n.sheet}] - ${n.name}:`);
    const res = parseNipponSheet(n.sheet, n.name);
    console.log(JSON.stringify(res, null, 2));
  }
}

main().catch(console.error).finally(() => prisma.$disconnect());
