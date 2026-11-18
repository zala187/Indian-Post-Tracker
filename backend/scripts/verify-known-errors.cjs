const fs = require('fs');
const path = require('path');
const xlsx = require('xlsx');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient({
  datasources: {
    db: { url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker_v2?schema=public' }
  }
});

const dir = path.resolve(__dirname, '../data/verified-disclosures');

async function main() {
  console.log('======================================================================');
  console.log('TASK 24B: STEP 1 — VERIFY AND CORRECT KNOWN MAPPING ERRORS');
  console.log('======================================================================\n');

  // Correction 1: Motilal Oswal Nasdaq 100 FoF
  console.log('--- 1. Motilal Oswal Nasdaq 100 FoF ---');
  const motilalCodes = ['145552', '145551', '145549', '145550'];
  for (const c of motilalCodes) {
    const f = await prisma.mutualFund.findUnique({ where: { schemeCode: c }, include: { amc: true } });
    console.log(`  AMFI: ${c} | AMC: ${(f?.amc?.name || 'N/A')} | Plan: ${f?.planType} | Option: ${f?.optionType} | Name: ${f?.schemeName}`);
  }
  const motilalWb = xlsx.readFile(path.join(dir, 'YO13_Motilal_Nasdaq100_FoF_September_2026.xlsx'));
  console.log(`  Workbook: YO13_Motilal_Nasdaq100_FoF_September_2026.xlsx | Sheet: YO13 (Exists: ${!!motilalWb.Sheets['YO13']})`);
  console.log(`  Official Header in YO13: [Row 7] ${JSON.stringify(xlsx.utils.sheet_to_json(motilalWb.Sheets['YO13'], {header:1})[7])}`);

  // Correction 2: Baroda BNP Paribas Aggressive Hybrid
  console.log('\n--- 2. Baroda BNP Paribas Aggressive Hybrid ---');
  const barodaCodes = ['150260', '150258', '147414', '147415'];
  for (const c of barodaCodes) {
    const f = await prisma.mutualFund.findUnique({ where: { schemeCode: c }, include: { amc: true } });
    console.log(`  AMFI: ${c} | AMC: ${(f?.amc?.name || 'N/A')} | Plan: ${f?.planType} | Option: ${f?.optionType} | Name: ${f?.schemeName}`);
  }
  const barodaWb = xlsx.readFile(path.join(dir, '69_baroda_bnpparibas_2024_09.xls'));
  console.log(`  Workbook: 69_baroda_bnpparibas_2024_09.xls | Sheet: T0ME19 (Exists: ${!!barodaWb.Sheets['T0ME19']})`);
  console.log(`  Official Header in T0ME19: [Row 0] ${JSON.stringify(xlsx.utils.sheet_to_json(barodaWb.Sheets['T0ME19'], {header:1})[0])}`);

  // Correction 3: Tata Digital India
  console.log('\n--- 3. Tata Digital India ---');
  const tataCodes = ['135800', '135795', '135797', '135796'];
  for (const c of tataCodes) {
    const f = await prisma.mutualFund.findUnique({ where: { schemeCode: c }, include: { amc: true } });
    console.log(`  AMFI: ${c} | AMC: ${(f?.amc?.name || 'N/A')} | Plan: ${f?.planType} | Option: ${f?.optionType} | Name: ${f?.schemeName}`);
  }
  const tataWb = xlsx.readFile(path.join(dir, '71_tata_all_schemes_2024_09.xlsx'));
  console.log(`  Workbook: 71_tata_all_schemes_2024_09.xlsx | Sheet: TDIF (Exists: ${!!tataWb.Sheets['TDIF']})`);
  console.log(`  Official Header in TDIF: [Row 2] ${JSON.stringify(xlsx.utils.sheet_to_json(tataWb.Sheets['TDIF'], {header:1})[2])}`);

  // Correction 4: Nippon India Corporate Bond
  console.log('\n--- 4. Nippon India Corporate Bond ---');
  const nimfCorpCodes = ['118814', '118807', '100856', '100859'];
  for (const c of nimfCorpCodes) {
    const f = await prisma.mutualFund.findUnique({ where: { schemeCode: c }, include: { amc: true } });
    console.log(`  AMFI: ${c} | AMC: ${(f?.amc?.name || 'N/A')} | Plan: ${f?.planType} | Option: ${f?.optionType} | Name: ${f?.schemeName}`);
  }
  const nimfWb = xlsx.readFile(path.join(dir, 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls'));
  console.log(`  Workbook: NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls | Sheet: IP (Exists: ${!!nimfWb.Sheets['IP']})`);
  console.log(`  Official Header in IP: [Row 0] ${JSON.stringify(xlsx.utils.sheet_to_json(nimfWb.Sheets['IP'], {header:1})[0])}`);

  // Correction 5: Nippon India Large Cap Fund
  console.log('\n--- 5. Nippon India Large Cap Fund ---');
  const nimfLargeCodes = ['118632', '100080'];
  for (const c of nimfLargeCodes) {
    const f = await prisma.mutualFund.findUnique({ where: { schemeCode: c }, include: { amc: true } });
    console.log(`  AMFI: ${c} | AMC: ${(f?.amc?.name || 'N/A')} | Plan: ${f?.planType} | Option: ${f?.optionType} | Name: ${f?.schemeName}`);
  }
  console.log(`  Workbook: NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls`);
  console.log(`  Sheet EA (Exists: ${!!nimfWb.Sheets['EA']}) -> Header: ${JSON.stringify(xlsx.utils.sheet_to_json(nimfWb.Sheets['EA'], {header:1})[0])}`);
  console.log(`  Sheet GS (Exists: ${!!nimfWb.Sheets['GS']}) -> Header: ${JSON.stringify(xlsx.utils.sheet_to_json(nimfWb.Sheets['GS'], {header:1})[0])}`);

  await prisma.$disconnect();
}

main().catch(async (e) => {
  console.error(e);
  await prisma.$disconnect();
  process.exit(1);
});
