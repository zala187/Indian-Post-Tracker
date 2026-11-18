const fs = require('fs');
const path = require('path');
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

async function searchCandidates() {
  console.log('--- FINDING CANDIDATES IN mf_tracker_v2 ---');

  // Let's check some prominent schemes in mf_tracker_v2 that are PORTFOLIO_UNAVAILABLE
  const searchTerms = [
    'Balanced Advantage',
    'Aggressive Hybrid',
    'Arbitrage',
    'MNC',
    'Innovation',
    'Flexi Cap',
    'Liquid',
    'Ultra Short',
    'Corporate Bond'
  ];

  for (const term of searchTerms) {
    const funds = await prisma.mutualFund.findMany({
      where: {
        portfolioStatus: 'PORTFOLIO_UNAVAILABLE',
        schemeName: { contains: term, mode: 'insensitive' },
        planType: 'Direct',
        optionType: 'Growth'
      },
      select: {
        id: true,
        schemeCode: true,
        schemeName: true,
        isin: true,
        aumCrores: true,
        amc: { select: { name: true } }
      },
      take: 8
    });

    console.log(`\nResults for term "${term}":`);
    funds.forEach(f => {
      console.log(`  [${f.schemeCode}] [${f.amc.name}] ${f.schemeName} | ISIN: ${f.isin} | AUM: ₹${f.aumCrores} Cr`);
    });
  }

  // Also check sheets in Groww and Baroda
  console.log('\n--- SCANNING GROWW SHEETS ---');
  const growwPath = path.join(baseDataDir, '78_groww_monthly_portfolio_2024_09.xlsx');
  const growwWb = xlsx.readFile(growwPath);
  for (const s of growwWb.SheetNames) {
    const sheet = growwWb.Sheets[s];
    const rows = xlsx.utils.sheet_to_json(sheet, { header: 1 });
    if (rows && rows.length > 2) {
      const title = rows[0] ? rows[0].filter(Boolean).join(' ') : '';
      const date = rows[1] ? rows[1].filter(Boolean).join(' ') : '';
      if (title.toLowerCase().includes('groww') || date.toLowerCase().includes('2026')) {
        console.log(`Groww Sheet: "${s}" | Title: "${title}" | Date: "${date}"`);
      }
    }
  }

  // Also check sheets in Baroda BNP Paribas
  console.log('\n--- SCANNING BARODA BNP PARIBAS SHEETS ---');
  const barodaPath = path.join(baseDataDir, '69_baroda_bnpparibas_2024_09.xls');
  const barodaWb = xlsx.readFile(barodaPath);
  for (const s of barodaWb.SheetNames) {
    const sheet = barodaWb.Sheets[s];
    const rows = xlsx.utils.sheet_to_json(sheet, { header: 1 });
    if (rows && rows.length > 2) {
      const title = rows[0] ? rows[0].filter(Boolean).join(' ') : '';
      const date = rows[1] ? rows[1].filter(Boolean).join(' ') : '';
      console.log(`Baroda Sheet: "${s}" | Title: "${title.substring(0, 60)}" | Date: "${date.substring(0, 40)}"`);
    }
  }

  await prisma.$disconnect();
}

searchCandidates().catch(e => {
  console.error(e);
  process.exit(1);
});
