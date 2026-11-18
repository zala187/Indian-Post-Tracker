const { PrismaClient } = require('@prisma/client');
const xlsx = require('xlsx');
const path = require('path');
const fs = require('fs');

const prisma = new PrismaClient();

const CANDIDATES = [
  {
    name: 'Groww Nifty Total Market Index Fund',
    amcCode: 'groww-mf',
    file: '78_groww_monthly_portfolio_2024_09.xlsx',
    sheet: 'IB18'
  },
  {
    name: 'Nippon India Japan Equity Fund',
    amcCode: 'nippon-mf',
    file: 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls',
    sheet: 'JE'
  },
  {
    name: 'Baroda BNP Paribas Large & Mid Cap Fund',
    amcCode: 'baroda-bnp-paribas-mf',
    file: '69_baroda_bnpparibas_2024_09.xls',
    sheet: 'YR54'
  },
  {
    name: 'Monarch Overnight Fund',
    amcCode: 'monarch-mf',
    file: '93_monarch_overnight_2024_09.xls',
    sheet: 'MNOVNFD'
  },
  {
    name: 'Tata Silver ETF Fund of Fund',
    amcCode: 'tata-mf',
    file: '71_tata_all_schemes_2024_09.xlsx',
    sheet: 'TSLVFOF'
  },
  {
    name: 'SBI ESG Exclusionary Strategy Fund',
    amcCode: 'sbi-mf',
    file: '6_sbi_all_schemes_2024_09.xlsx',
    sheet: 'SMEEF'
  },
  {
    name: 'Nippon India Fixed Maturity Plan - XLIV - Series 1',
    amcCode: 'nippon-mf',
    file: 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls',
    sheet: 'W5'
  },
  {
    name: 'Nippon India Quarterly Interval Fund - Series 2',
    amcCode: 'nippon-mf',
    file: 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls',
    sheet: 'K5'
  },
  {
    name: 'Groww Nifty EV & New Age Auto ETF FOF',
    amcCode: 'groww-mf',
    file: '78_groww_monthly_portfolio_2024_09.xlsx',
    sheet: 'IB22'
  },
  {
    name: 'Tata Arbitrage Fund',
    amcCode: 'tata-mf',
    file: '71_tata_all_schemes_2024_09.xlsx',
    sheet: 'TAF'
  }
];

async function inspectCandidate(cand) {
  console.log(`\n======================================================`);
  console.log(`CANDIDATE: ${cand.name} (${cand.amcCode})`);
  console.log(`FILE: ${cand.file} | SHEET: ${cand.sheet}`);
  console.log(`======================================================`);

  const filePath = path.resolve(__dirname, '../data/verified-disclosures', cand.file);
  if (!fs.existsSync(filePath)) {
    console.log(`File does not exist: ${filePath}`);
    return { ...cand, status: 'FILE_NOT_FOUND' };
  }

  const wb = xlsx.readFile(filePath);
  if (!wb.Sheets[cand.sheet]) {
    console.log(`Sheet '${cand.sheet}' not found in workbook!`);
    return { ...cand, status: 'SHEET_NOT_FOUND' };
  }

  const sheet = wb.Sheets[cand.sheet];
  const rows = xlsx.utils.sheet_to_json(sheet, { header: 1, raw: false });
  console.log(`Total rows in sheet: ${rows.length}`);

  // Inspect first 10 rows for metadata
  console.log('--- Metadata Rows (1-8) ---');
  for (let r = 0; r < Math.min(8, rows.length); r++) {
    console.log(`Row ${r + 1}:`, rows[r]?.filter(Boolean).slice(0, 5).join(' | '));
  }

  // Find matching scheme in DB
  const dbSchemes = await prisma.mutualFund.findMany({
    where: {
      amc: { code: cand.amcCode },
      schemeName: { contains: cand.name.split(' ')[0], mode: 'insensitive' }
    },
    include: { amc: true }
  });

  console.log(`\nPotential DB matches: ${dbSchemes.length}`);
  for (let s of dbSchemes.slice(0, 5)) {
    console.log(`- ID: ${s.id} | Code: ${s.schemeCode} | Name: ${s.schemeName} | Status: ${s.portfolioStatus} | AUM: ${s.aumCrores}`);
  }

  return { cand, rowsCount: rows.length };
}

async function main() {
  for (let cand of CANDIDATES) {
    await inspectCandidate(cand);
  }
}

main().catch(console.error).finally(() => prisma.$disconnect());
