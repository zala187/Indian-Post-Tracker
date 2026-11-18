const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const xlsx = require('../node_modules/xlsx');
const { PrismaClient } = require('../node_modules/@prisma/client');

const prisma = new PrismaClient({
  datasources: {
    db: {
      url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker_v2?schema=public'
    }
  }
});

const baseDataDir = path.resolve(__dirname, '../data/verified-disclosures');

function getSha256(filePath) {
  const buf = fs.readFileSync(filePath);
  return crypto.createHash('sha256').update(buf).digest('hex').toUpperCase();
}

async function run() {
  console.log('=== CURRENT 25 VERIFIED SCHEMES ===');
  const verified = await prisma.mutualFund.findMany({
    where: { portfolioStatus: 'PORTFOLIO_VERIFIED' },
    select: {
      id: true,
      schemeCode: true,
      schemeName: true,
      isin: true,
      holdings: { select: { id: true } }
    },
    orderBy: { schemeCode: 'asc' }
  });

  const verifiedCodes = new Set(verified.map(v => v.schemeCode));
  console.log(`Verified count: ${verified.length}`);
  verified.forEach(v => {
    console.log(`[${v.schemeCode}] (${v.holdings.length} h) ${v.schemeName}`);
  });

  console.log('\n=== CHECKING CANDIDATES IN WORKBOOKS ===');

  // Let's inspect NIMF workbook sheets
  const nimfPath = path.join(baseDataDir, 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls');
  const nimfWb = xlsx.readFile(nimfPath);
  console.log(`NIMF sheet count: ${nimfWb.SheetNames.length}`);

  // Let's inspect Groww workbook sheets
  const growwPath = path.join(baseDataDir, '78_groww_monthly_portfolio_2024_09.xlsx');
  const growwWb = xlsx.readFile(growwPath);
  console.log(`Groww sheet count: ${growwWb.SheetNames.length}`);

  // Let's inspect Baroda BNP Paribas workbook sheets
  const barodaPath = path.join(baseDataDir, '69_baroda_bnpparibas_2024_09.xls');
  const barodaWb = xlsx.readFile(barodaPath);
  console.log(`Baroda sheet count: ${barodaWb.SheetNames.length}`);

  // Let's inspect HDFC Large Cap and Mid Cap workbooks
  const hdfcMidPath = path.join(baseDataDir, 'Monthly_HDFC_Mid_Cap_Fund_30_September_2026.xlsx');
  if (fs.existsSync(hdfcMidPath)) {
    const hdfcMidWb = xlsx.readFile(hdfcMidPath);
    console.log(`HDFC Mid Cap sheets: ${hdfcMidWb.SheetNames.join(', ')}`);
  }

  // Let's scan all sheets in NIMF and find schemes in our database that are PORTFOLIO_UNAVAILABLE
  console.log('\n--- SCANNING NIMF SHEETS FOR MATCHING UNVERIFIED SCHEMES ---');
  for (const sheetName of nimfWb.SheetNames) {
    const sheet = nimfWb.Sheets[sheetName];
    const rows = xlsx.utils.sheet_to_json(sheet, { header: 1 });
    if (!rows || rows.length < 3) continue;

    const row0 = String(rows[0] ? rows[0].filter(Boolean).join(' ') : '');
    const row1 = String(rows[1] ? rows[1].filter(Boolean).join(' ') : '');

    // Check if mentions September 30, 2026
    const hasSep2026 = row0.includes('2026') || row1.includes('2026') || row0.includes('Sep') || row1.includes('Sep');

    // Count holdings in sheet
    let holdingCount = 0;
    for (let r = 4; r < rows.length; r++) {
      const row = rows[r] || [];
      const isin = String(row[1] || '').trim();
      if (isin.startsWith('IN')) holdingCount++;
    }

    if (holdingCount > 0) {
      console.log(`NIMF Sheet: "${sheetName}" | Holdings: ${holdingCount} | Header: "${row0.substring(0, 70)}..." | DateRow: "${row1.substring(0, 50)}"`);
    }
  }

  await prisma.$disconnect();
}

run().catch(e => {
  console.error(e);
  process.exit(1);
});
