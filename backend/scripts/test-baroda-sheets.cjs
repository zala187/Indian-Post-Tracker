const xlsx = require('xlsx');
const path = require('path');
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient({
  datasources: {
    db: {
      url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker_v2?schema=public'
    }
  }
});

async function main() {
  const parserMod = await import('../src/scraper/excelParser.js');
  const parseDisclosureWorkbook = parserMod.parseDisclosureWorkbook;

  const testSheets = [
    { sheet: 'T0ME30', term: 'Value Fund', name: 'Baroda BNP Paribas Value Fund' },
    { sheet: 'T0ME33', term: 'Nifty 50 Index', name: 'Baroda BNP Paribas Nifty 50 Index Fund' },
    { sheet: 'T0ME34', term: 'Innovation', name: 'Baroda BNP Paribas Innovation Fund' },
    { sheet: 'T0ME37', term: 'Manufacturing', name: 'Baroda BNP Paribas Manufacturing Fund' },
    { sheet: 'T0ME38', term: 'Dividend Yield', name: 'Baroda BNP Paribas Dividend Yield Fund' },
    { sheet: 'T0ME08', term: 'Conservative Hybrid', name: 'Baroda BNP Paribas Conservative Hybrid Fund' },
    { sheet: 'T0ME18', term: 'Arbitrage', name: 'Baroda BNP Paribas Arbitrage Fund' },
    { sheet: 'YR04', term: 'Multi Cap', name: 'Baroda BNP Paribas Multi Cap Fund' },
    { sheet: 'YR48', term: 'Balanced Advantage', name: 'Baroda BNP Paribas Balanced Advantage Fund' },
    { sheet: 'YR54', term: 'Large & Mid', name: 'Baroda BNP Paribas Large & Mid Cap Fund' },
    { sheet: 'YR56', term: 'Business Cycle', name: 'Baroda BNP Paribas Business Cycle Fund' }
  ];

  console.log('=== TESTING CANDIDATE SHEETS IN 69_baroda_bnpparibas_2024_09.xls ===\n');

  for (const c of testSheets) {
    try {
      const parsed = parseDisclosureWorkbook(path.resolve(__dirname, '../data/verified-disclosures/69_baroda_bnpparibas_2024_09.xls'), {
        sheetName: c.sheet,
        defaultPortfolioMonth: '2026-09-30'
      });
      const sumWeight = parsed.holdings.reduce((s, h) => s + h.percentageOfNav, 0);

      // Find in DB
      const funds = await prisma.mutualFund.findMany({
        where: {
          amc: { code: 'baroda-bnp-paribas-mf' },
          schemeName: { contains: c.term, mode: 'insensitive' },
          planType: 'Direct',
          optionType: 'Growth'
        },
        select: { id: true, schemeCode: true, schemeName: true, portfolioStatus: true }
      });

      console.log(`Sheet "${c.sheet}" (${c.name}):`);
      console.log(`  Holdings: ${parsed.holdings.length} | Sum Weight: ${sumWeight.toFixed(4)}% | AUM: ${parsed.metadata.disclosedAumCrores || 'NULL'} Cr`);
      console.log(`  Matching DB Funds:`, funds);
    } catch (err) {
      console.log(`Sheet "${c.sheet}" failed:`, err.message);
    }
  }

  await prisma.$disconnect();
}

main().catch(console.error);
