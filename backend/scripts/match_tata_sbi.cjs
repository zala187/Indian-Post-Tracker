const { PrismaClient } = require('@prisma/client');
const xlsx = require('xlsx');
const path = require('path');

const prisma = new PrismaClient({
  datasources: { db: { url: 'postgresql://postgres:7043@localhost:5432/mf_tracker_task4_isolated?schema=public' } }
});

const dir = path.join(__dirname, '../data/verified-disclosures');

async function main() {
  console.log('=== MATCHING TATA SHEETS TO UNVERIFIED SCHEMES ===');
  const tataWb = xlsx.readFile(path.join(dir, '71_tata_all_schemes_2024_09.xlsx'));
  const tataIdx = xlsx.utils.sheet_to_json(tataWb.Sheets['Index']);
  const tataUnavail = await prisma.mutualFund.findMany({
    where: { amc: { code: 'tata-mf' }, portfolioStatus: 'PORTFOLIO_UNAVAILABLE' },
    select: { id: true, schemeCode: true, schemeName: true }
  });

  const matchedTata = [];
  for (const row of tataIdx) {
    const sName = (row['SCHEME NAME'] || '').toUpperCase();
    const sCode = row['SCHEME CODE'];
    if (!sCode || !sName) continue;
    const dbMatch = tataUnavail.find(u => u.schemeName.toUpperCase() === sName);
    if (dbMatch) {
      matchedTata.push({ sheetCode: sCode, schemeName: sName, dbScheme: dbMatch });
    }
  }
  console.log(`Matched Tata unverified schemes in workbook: ${matchedTata.length}`);
  console.log(JSON.stringify(matchedTata.slice(0, 10), null, 2));

  console.log('\n=== MATCHING SBI SHEETS TO UNVERIFIED SCHEMES ===');
  const sbiWb = xlsx.readFile(path.join(dir, '6_sbi_all_schemes_2024_09.xlsx'));
  const sbiIdx = xlsx.utils.sheet_to_json(sbiWb.Sheets['Index']);
  const sbiUnavail = await prisma.mutualFund.findMany({
    where: { amc: { code: 'sbi-mf' }, portfolioStatus: 'PORTFOLIO_UNAVAILABLE' },
    select: { id: true, schemeCode: true, schemeName: true }
  });

  const matchedSbi = [];
  for (const row of sbiIdx) {
    const sName = Object.values(row).join(' ').toUpperCase();
    const dbMatch = sbiUnavail.find(u => sName.includes(u.schemeName.toUpperCase()));
    if (dbMatch) {
      matchedSbi.push({ row, dbScheme: dbMatch });
    }
  }
  console.log(`Matched SBI unverified schemes: ${matchedSbi.length}`);
  console.log(JSON.stringify(matchedSbi.slice(0, 5), null, 2));

  await prisma.$disconnect();
}

main().catch(console.error);
