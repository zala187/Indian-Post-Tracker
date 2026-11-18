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

  const wb = xlsx.readFile(path.resolve(__dirname, '../data/verified-disclosures/78_groww_monthly_portfolio_2024_09.xlsx'));

  console.log('=== CHECKING GROWW SHEETS ===\n');

  for (const s of wb.SheetNames.slice(0, 15)) {
    const sheet = wb.Sheets[s];
    const data = xlsx.utils.sheet_to_json(sheet, { header: 1 });
    const row0 = String(data[0]?.[1] || data[0]?.[0] || '');
    const dateRow = String(data[1]?.[0] || '');
    
    // Look up in DB
    const match = row0.replace(/^IB\d+[\s-]+/, '').trim();
    if (!match) continue;

    const funds = await prisma.mutualFund.findMany({
      where: {
        amc: { code: 'groww-mf' },
        schemeName: { contains: match, mode: 'insensitive' },
        planType: 'Direct',
        optionType: 'Growth'
      },
      select: { id: true, schemeCode: true, schemeName: true, portfolioStatus: true }
    });

    try {
      const parsed = parseDisclosureWorkbook(path.resolve(__dirname, '../data/verified-disclosures/78_groww_monthly_portfolio_2024_09.xlsx'), {
        sheetName: s,
        defaultPortfolioMonth: '2026-09-30'
      });
      const sumWeight = parsed.holdings.reduce((sum, h) => sum + h.percentageOfNav, 0);
      console.log(`Sheet "${s}" -> "${row0}" (${dateRow}):`);
      console.log(`  Holdings: ${parsed.holdings.length} | Sum Weight: ${sumWeight.toFixed(4)}% | AUM: ${parsed.metadata.disclosedAumCrores || 'NULL'} Cr`);
      console.log(`  Matching DB Funds:`, funds);
    } catch (err) {
      console.log(`Sheet "${s}" failed:`, err.message);
    }
  }

  await prisma.$disconnect();
}

main().catch(console.error);
