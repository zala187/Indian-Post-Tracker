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
    { sheet: 'SF', term: 'Sensex Plan', name: 'Nippon India Index Fund - BSE Sensex Plan' },
    { sheet: 'AF', term: 'Arbitrage', name: 'Nippon India Arbitrage Fund' },
    { sheet: 'SH', term: 'Aggressive Hybrid', name: 'Nippon India Aggressive Hybrid Fund' },
    { sheet: 'LF', term: 'Liquid', name: 'Nippon India Liquid Fund' },
    { sheet: 'LQ', term: 'Money Market', name: 'Nippon India Money Market Fund' },
    { sheet: 'QP', term: 'Quant', name: 'Nippon India Quant Fund' },
    { sheet: 'IX', term: 'Nifty IT', name: 'Nippon India Nifty IT Index Fund' },
    { sheet: 'BX', term: 'Nifty Bank', name: 'Nippon India Nifty Bank Index Fund' },
    { sheet: 'AN', term: 'Auto Index', name: 'Nippon India Nifty Auto Index Fund' },
    { sheet: 'RN', term: 'Realty Index', name: 'Nippon India Nifty Realty Index Fund' }
  ];

  console.log('=== TESTING CANDIDATE SHEETS IN NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls ===\n');

  for (const c of testSheets) {
    try {
      const parsed = parseDisclosureWorkbook(path.resolve(__dirname, '../data/verified-disclosures/NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls'), {
        sheetName: c.sheet,
        defaultPortfolioMonth: '2026-09-30'
      });
      const sumWeight = parsed.holdings.reduce((s, h) => s + h.percentageOfNav, 0);

      // Find in DB
      const funds = await prisma.mutualFund.findMany({
        where: {
          amc: { code: 'nippon-mf' },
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
