const fs = require('fs');
const path = require('path');
const xlsx = require('xlsx');
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const dir = path.join(__dirname, '../data/verified-disclosures');

async function analyzeWorkbooks() {
  console.log('=== Analyzing Multi-Scheme Workbooks & Sheet Mapping ===');

  // Let's check NIMF (Nippon) Index sheet
  const nimfWb = xlsx.readFile(path.join(dir, 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls'));
  console.log(`\nNIMF total sheets: ${nimfWb.SheetNames.length}`);
  if (nimfWb.SheetNames.includes('Index')) {
    const idx = xlsx.utils.sheet_to_json(nimfWb.Sheets['Index'], { header: 1 });
    console.log('NIMF Index first 10 rows:', idx.slice(0, 10));
  }

  // Let's check Baroda Index sheet
  const barodaWb = xlsx.readFile(path.join(dir, '69_baroda_bnpparibas_2024_09.xls'));
  console.log(`\nBaroda total sheets: ${barodaWb.SheetNames.length}`);
  if (barodaWb.SheetNames.includes('Index')) {
    const idx = xlsx.utils.sheet_to_json(barodaWb.Sheets['Index'], { header: 1 });
    console.log('Baroda Index first 10 rows:', idx.slice(0, 10));
  }

  // Let's check Groww sheets (Groww doesn't have an Index sheet, it has IB01, IB02...)
  const growwWb = xlsx.readFile(path.join(dir, '78_groww_monthly_portfolio_2024_09.xlsx'));
  console.log(`\nGroww total sheets: ${growwWb.SheetNames.length}`);
  // Let's inspect IB01 first few rows
  const ib01 = xlsx.utils.sheet_to_json(growwWb.Sheets['IB01'], { header: 1 }).slice(0, 6);
  console.log('Groww IB01 top rows:', ib01);

  // Let's check SBI Index sheet
  const sbiWb = xlsx.readFile(path.join(dir, '6_sbi_all_schemes_2024_09.xlsx'));
  console.log(`\nSBI total sheets: ${sbiWb.SheetNames.length}`);
  if (sbiWb.SheetNames.includes('Index')) {
    const idx = xlsx.utils.sheet_to_json(sbiWb.Sheets['Index'], { header: 1 });
    console.log('SBI Index first 10 rows:', idx.slice(0, 10));
  }

  // Let's check Tata Index sheet
  const tataWb = xlsx.readFile(path.join(dir, '71_tata_all_schemes_2024_09.xlsx'));
  console.log(`\nTata total sheets: ${tataWb.SheetNames.length}`);
  if (tataWb.SheetNames.includes('Index')) {
    const idx = xlsx.utils.sheet_to_json(tataWb.Sheets['Index'], { header: 1 });
    console.log('Tata Index first 10 rows:', idx.slice(0, 10));
  }

  await prisma.$disconnect();
}

analyzeWorkbooks().catch(console.error);
