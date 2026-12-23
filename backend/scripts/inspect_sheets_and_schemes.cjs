const { PrismaClient } = require('@prisma/client');
const xlsx = require('xlsx');
const path = require('path');
const fs = require('fs');

const prisma = new PrismaClient({
  datasources: { db: { url: 'postgresql://postgres:7043@localhost:5432/mf_tracker_task4_isolated?schema=public' } }
});

const dir = path.join(__dirname, '../data/verified-disclosures');

async function main() {
  console.log('=== CHECKING ZERODHA SCHEMES IN WORKBOOKS ===');
  const zFiles = [
    '49_zerodha_largemid250_2026_10.xlsx',
    '49_zerodha_elss_2026_10.xlsx',
    '49_zerodha_gold_2026_10.xlsx',
    '49_zerodha_silver_2026_10.xlsx'
  ];
  for (const f of zFiles) {
    const wb = xlsx.readFile(path.join(dir, f));
    console.log(`File: ${f}, Sheet: ${wb.SheetNames[0]}`);
    const ws = wb.Sheets[wb.SheetNames[0]];
    const title = ws['A2'] ? ws['A2'].v : ws['A1']?.v;
    console.log('  Title:', title);
  }

  console.log('\n=== CHECKING HELIOS SMALLCAP & OVERNIGHT ===');
  const hFiles = ['47_helios_smallcap_2026_10.xlsx', '47_helios_overnight_2026_10.xlsx'];
  for (const f of hFiles) {
    const wb = xlsx.readFile(path.join(dir, f));
    console.log(`File: ${f}, Sheet: ${wb.SheetNames[0]}`);
    const ws = wb.Sheets[wb.SheetNames[0]];
    const title = ws['A2'] ? ws['A2'].v : ws['A1']?.v;
    console.log('  Title:', title);
  }
  const hSmall = await prisma.mutualFund.findMany({
    where: { amc: { code: 'helios-mf' }, schemeName: { contains: 'Small' } },
    select: { id: true, schemeCode: true, schemeName: true, portfolioStatus: true, _count: { select: { holdings: true } } }
  });
  console.log('Helios Small Cap schemes in DB:', JSON.stringify(hSmall, null, 2));

  console.log('\n=== CHECKING DSP DEBT SHEETS ===');
  const dspWb = xlsx.readFile(path.join(dir, '12_dsp_statutory_debt_2026_10.xlsx'));
  console.log('DSP Sheets:', dspWb.SheetNames);
  for (const s of dspWb.SheetNames) {
    const ws = dspWb.Sheets[s];
    console.log(`  Sheet ${s}: Row 1 = ${ws['A1']?.v || ws['B1']?.v}, Row 2 = ${ws['A2']?.v || ws['B2']?.v}`);
  }

  const dspCredit = await prisma.mutualFund.findMany({
    where: { amc: { code: 'dsp-mf' }, schemeName: { contains: 'Credit Risk' } },
    select: { id: true, schemeCode: true, schemeName: true, portfolioStatus: true, _count: { select: { holdings: true } } }
  });
  console.log('DSP Credit Risk schemes in DB:', JSON.stringify(dspCredit, null, 2));

  await prisma.$disconnect();
}

main().catch(console.error);
