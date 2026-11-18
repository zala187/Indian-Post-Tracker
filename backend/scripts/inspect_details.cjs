const { PrismaClient } = require('@prisma/client');
const xlsx = require('xlsx');
const path = require('path');

const prisma = new PrismaClient();

async function inspectBaroda() {
  console.log('\n--- 1. BARODA LARGE & MID CAP ---');
  const matches = await prisma.mutualFund.findMany({
    where: {
      amc: { code: 'baroda-bnp-paribas-mf' },
      schemeName: { contains: 'Large & Mid', mode: 'insensitive' }
    }
  });
  console.log('Baroda Large & Mid DB schemes:', matches.map(m => ({ id: m.id, code: m.schemeCode, name: m.schemeName, plan: m.planType, opt: m.optionType, status: m.portfolioStatus })));

  const wbPath = path.resolve(__dirname, '../data/verified-disclosures/69_baroda_bnpparibas_2024_09.xls');
  const wb = xlsx.readFile(wbPath);
  const sheet = wb.Sheets['YR54'];
  const rows = xlsx.utils.sheet_to_json(sheet, { header: 1, raw: false });
  console.log('Sheet YR54 rows count:', rows.length);
  for (let r = 0; r < 12; r++) {
    console.log(`Row ${r+1}:`, rows[r]?.filter(Boolean).join(' | '));
  }
  for (let r = rows.length - 10; r < rows.length; r++) {
    console.log(`End Row ${r+1}:`, rows[r]?.filter(Boolean).join(' | '));
  }
}

async function inspectGrowwTotalMarket() {
  console.log('\n--- 2. GROWW TOTAL MARKET (IB18) ---');
  const matches = await prisma.mutualFund.findMany({
    where: {
      amc: { code: 'groww-mf' },
      schemeName: { contains: 'Total Market', mode: 'insensitive' }
    }
  });
  console.log('Groww Total Market DB schemes:', matches.map(m => ({ id: m.id, code: m.schemeCode, name: m.schemeName, plan: m.planType, opt: m.optionType, status: m.portfolioStatus })));

  const wbPath = path.resolve(__dirname, '../data/verified-disclosures/78_groww_monthly_portfolio_2024_09.xlsx');
  const wb = xlsx.readFile(wbPath);
  const sheet = wb.Sheets['IB18'];
  const rows = xlsx.utils.sheet_to_json(sheet, { header: 1, raw: false });
  console.log('Sheet IB18 rows count:', rows.length);
  for (let r = rows.length - 15; r < rows.length; r++) {
    console.log(`End Row ${r+1}:`, rows[r]?.filter(Boolean).join(' | '));
  }
}

async function inspectMonarch() {
  console.log('\n--- 3. MONARCH OVERNIGHT (MNOVNFD) ---');
  const matches = await prisma.mutualFund.findMany({
    where: {
      amc: { code: 'monarch-mf' },
      schemeName: { contains: 'Overnight', mode: 'insensitive' }
    }
  });
  console.log('Monarch Overnight DB schemes:', matches.map(m => ({ id: m.id, code: m.schemeCode, name: m.schemeName, plan: m.planType, opt: m.optionType, status: m.portfolioStatus })));

  const wbPath = path.resolve(__dirname, '../data/verified-disclosures/93_monarch_overnight_2024_09.xls');
  const wb = xlsx.readFile(wbPath);
  const sheet = wb.Sheets['MNOVNFD'];
  const rows = xlsx.utils.sheet_to_json(sheet, { header: 1, raw: false });
  console.log('Sheet MNOVNFD rows count:', rows.length);
  for (let r = 0; r < 20; r++) {
    console.log(`Row ${r+1}:`, rows[r]?.filter(Boolean).join(' | '));
  }
  for (let r = rows.length - 10; r < rows.length; r++) {
    console.log(`End Row ${r+1}:`, rows[r]?.filter(Boolean).join(' | '));
  }
}

async function inspectTataAndSBI() {
  console.log('\n--- 4. TATA & SBI DATES ---');
  const tataPath = path.resolve(__dirname, '../data/verified-disclosures/71_tata_all_schemes_2024_09.xlsx');
  const tataWb = xlsx.readFile(tataPath);
  const tslv = tataWb.Sheets['TSLVFOF'];
  const tslvRows = xlsx.utils.sheet_to_json(tslv, { header: 1, raw: false });
  console.log('Tata TSLVFOF Header Rows:');
  for (let r = 0; r < 8; r++) console.log(`Row ${r+1}:`, tslvRows[r]?.filter(Boolean).join(' | '));

  const taf = tataWb.Sheets['TAF'];
  const tafRows = xlsx.utils.sheet_to_json(taf, { header: 1, raw: false });
  console.log('Tata TAF Header Rows:');
  for (let r = 0; r < 8; r++) console.log(`Row ${r+1}:`, tafRows[r]?.filter(Boolean).join(' | '));

  const sbiPath = path.resolve(__dirname, '../data/verified-disclosures/6_sbi_all_schemes_2024_09.xlsx');
  const sbiWb = xlsx.readFile(sbiPath);
  const smeef = sbiWb.Sheets['SMEEF'];
  const smeefRows = xlsx.utils.sheet_to_json(smeef, { header: 1, raw: false });
  console.log('SBI SMEEF Header Rows:');
  for (let r = 0; r < 8; r++) console.log(`Row ${r+1}:`, smeefRows[r]?.filter(Boolean).join(' | '));
}

async function inspectNipponFmpIntervalJapan() {
  console.log('\n--- 5. NIPPON JAPAN, W5, K5 ---');
  const nipPath = path.resolve(__dirname, '../data/verified-disclosures/NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls');
  const nipWb = xlsx.readFile(nipPath);

  const je = nipWb.Sheets['JE'];
  const jeRows = xlsx.utils.sheet_to_json(je, { header: 1, raw: false });
  for (let r = jeRows.length - 8; r < jeRows.length; r++) console.log(`JE End Row ${r+1}:`, jeRows[r]?.filter(Boolean).join(' | '));

  const w5 = nipWb.Sheets['W5'];
  const w5Rows = xlsx.utils.sheet_to_json(w5, { header: 1, raw: false });
  console.log('W5 Row 1:', w5Rows[0]?.filter(Boolean).join(' | '));

  const k5 = nipWb.Sheets['K5'];
  const k5Rows = xlsx.utils.sheet_to_json(k5, { header: 1, raw: false });
  console.log('K5 Row 1:', k5Rows[0]?.filter(Boolean).join(' | '));
}

async function inspectGrowwEv() {
  console.log('\n--- 6. GROWW EV & AUTO (IB22) ---');
  const wbPath = path.resolve(__dirname, '../data/verified-disclosures/78_groww_monthly_portfolio_2024_09.xlsx');
  const wb = xlsx.readFile(wbPath);
  const sheet = wb.Sheets['IB22'];
  const rows = xlsx.utils.sheet_to_json(sheet, { header: 1, raw: false });
  console.log('IB22 non-empty rows:');
  for (let r = 0; r < rows.length; r++) {
    const row = rows[r];
    if (row && row.some(c => c && String(c).trim() !== '' && String(c) !== 'NIL')) {
      console.log(`Row ${r+1}:`, row.filter(Boolean).join(' | '));
    }
  }
}

async function main() {
  await inspectBaroda();
  await inspectGrowwTotalMarket();
  await inspectMonarch();
  await inspectTataAndSBI();
  await inspectNipponFmpIntervalJapan();
  await inspectGrowwEv();
}

main().catch(console.error).finally(() => prisma.$disconnect());
