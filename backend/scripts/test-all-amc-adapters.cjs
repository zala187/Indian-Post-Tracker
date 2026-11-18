const fs = require('fs');
const path = require('path');
const xlsx = require('xlsx');
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const dir = path.join(__dirname, '../data/verified-disclosures');

async function testAdapters() {
  console.log('=== Testing AMC Scheme Discovery & Parsing ===');

  // 1. Check existing verified schemes so we NEVER alter or corrupt them
  const existingVerified = await prisma.mutualFund.findMany({
    where: { portfolioStatus: 'PORTFOLIO_VERIFIED' },
    select: { id: true, schemeCode: true, schemeName: true, amc: { select: { code: true } } }
  });
  console.log(`Currently verified schemes in DB: ${existingVerified.length}`);
  const verifiedCodes = new Set(existingVerified.map(f => f.schemeCode));

  // 2. Test Nippon Mapping
  console.log('\n--- 1. Testing Nippon India Adapter ---');
  const nimfWb = xlsx.readFile(path.join(dir, 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls'));
  const nimfIndexWs = nimfWb.Sheets['Index'];
  const nimfIndexRows = xlsx.utils.sheet_to_json(nimfIndexWs, { header: 1 });
  let nimfMapped = 0;
  for (const row of nimfIndexRows) {
    if (!row || row.length < 2) continue;
    const sheetCode = String(row[0]).trim();
    const rawName = String(row[1]).trim();
    if (!sheetCode || sheetCode.toUpperCase() === 'INDEX' || !nimfWb.Sheets[sheetCode]) continue;

    // Find scheme in DB
    const cleanName = rawName.split('(')[0].trim();
    const dbSchemes = await prisma.mutualFund.findMany({
      where: {
        amc: { code: 'nippon-mf' },
        schemeName: { contains: cleanName, mode: 'insensitive' },
        planType: { contains: 'Direct', mode: 'insensitive' },
        optionType: { contains: 'Growth', mode: 'insensitive' },
      }
    });
    if (dbSchemes.length > 0) {
      nimfMapped++;
    }
  }
  console.log(`NIMF sheets mapped to DB Direct Growth schemes: ${nimfMapped} / ${nimfWb.SheetNames.length - 1}`);

  // 3. Test Baroda Mapping
  console.log('\n--- 2. Testing Baroda BNP Paribas Adapter ---');
  const barodaWb = xlsx.readFile(path.join(dir, '69_baroda_bnpparibas_2024_09.xls'));
  const barodaIndexWs = barodaWb.Sheets['Index'];
  const barodaIndexRows = xlsx.utils.sheet_to_json(barodaIndexWs, { header: 1 });
  let barodaMapped = 0;
  for (const row of barodaIndexRows) {
    if (!row || row.length < 3) continue;
    const sheetCode = String(row[1]).trim();
    const rawName = String(row[2]).trim();
    if (!sheetCode || sheetCode.toUpperCase() === 'SHORT NAME' || !barodaWb.Sheets[sheetCode]) continue;

    const cleanName = rawName.replace(/^Baroda BNP Paribas\s+/i, '').split('(')[0].trim();
    const dbSchemes = await prisma.mutualFund.findMany({
      where: {
        amc: { code: 'baroda-bnp-paribas-mf' },
        schemeName: { contains: cleanName, mode: 'insensitive' },
        planType: { contains: 'Direct', mode: 'insensitive' },
        optionType: { contains: 'Growth', mode: 'insensitive' },
      }
    });
    if (dbSchemes.length > 0) {
      barodaMapped++;
    }
  }
  console.log(`Baroda sheets mapped to DB Direct Growth schemes: ${barodaMapped} / ${barodaWb.SheetNames.length - 1}`);

  // 4. Test SBI Mapping
  console.log('\n--- 3. Testing SBI Adapter ---');
  const sbiWb = xlsx.readFile(path.join(dir, '6_sbi_all_schemes_2024_09.xlsx'));
  const sbiIndexWs = sbiWb.Sheets['Index'];
  const sbiIndexRows = xlsx.utils.sheet_to_json(sbiIndexWs, { header: 1 });
  let sbiMapped = 0;
  for (const row of sbiIndexRows) {
    if (!row || row.length < 3) continue;
    const sheetCode = String(row[1]).trim();
    const rawName = String(row[2]).trim();
    if (!sheetCode || sheetCode === 'Scheme Short code' || !sbiWb.Sheets[sheetCode]) continue;

    const cleanName = rawName.replace(/^SBI\s+/i, '').split('(')[0].trim();
    const dbSchemes = await prisma.mutualFund.findMany({
      where: {
        amc: { code: 'sbi-mf' },
        schemeName: { contains: cleanName, mode: 'insensitive' },
        planType: { contains: 'Direct', mode: 'insensitive' },
        optionType: { contains: 'Growth', mode: 'insensitive' },
      }
    });
    if (dbSchemes.length > 0) {
      sbiMapped++;
    }
  }
  console.log(`SBI sheets mapped to DB Direct Growth schemes: ${sbiMapped} / ${sbiWb.SheetNames.length - 1}`);

  // 5. Test Tata Mapping
  console.log('\n--- 4. Testing Tata Adapter ---');
  const tataWb = xlsx.readFile(path.join(dir, '71_tata_all_schemes_2024_09.xlsx'));
  const tataIndexWs = tataWb.Sheets['Index'];
  const tataIndexRows = xlsx.utils.sheet_to_json(tataIndexWs, { header: 1 });
  let tataMapped = 0;
  for (const row of tataIndexRows) {
    if (!row || row.length < 3) continue;
    const sheetCode = String(row[1]).trim();
    const rawName = String(row[2]).trim();
    if (!sheetCode || sheetCode === 'SCHEME CODE' || !tataWb.Sheets[sheetCode]) continue;

    const cleanName = rawName.replace(/^TATA\s+/i, '').split('(')[0].trim();
    const dbSchemes = await prisma.mutualFund.findMany({
      where: {
        amc: { code: 'tata-mf' },
        schemeName: { contains: cleanName, mode: 'insensitive' },
        planType: { contains: 'Direct', mode: 'insensitive' },
        optionType: { contains: 'Growth', mode: 'insensitive' },
      }
    });
    if (dbSchemes.length > 0) {
      tataMapped++;
    }
  }
  console.log(`Tata sheets mapped to DB Direct Growth schemes: ${tataMapped} / ${tataWb.SheetNames.length - 3}`);

  await prisma.$disconnect();
}

testAdapters().catch(console.error);
