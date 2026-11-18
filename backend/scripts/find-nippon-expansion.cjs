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
  const wb = xlsx.readFile(path.resolve(__dirname, '../data/verified-disclosures/NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls'));
  const indexSheet = wb.Sheets['Index'];
  const indexData = xlsx.utils.sheet_to_json(indexSheet, { header: 1 });

  const sheetToName = new Map();
  for (const r of indexData) {
    if (r && r[0] && r[1]) {
      const code = String(r[0]).trim();
      const name = String(r[1]).trim();
      sheetToName.set(code, name);
    }
  }
  console.log(`Loaded ${sheetToName.size} scheme mappings from Nippon Index sheet`);

  // Check which unverified Nippon funds in DB match
  const unverifiedNippon = await prisma.mutualFund.findMany({
    where: {
      amc: { code: 'nippon-mf' },
      portfolioStatus: { not: 'PORTFOLIO_VERIFIED' },
      planType: 'Direct',
      optionType: 'Growth'
    },
    select: { id: true, schemeCode: true, schemeName: true, category: true }
  });
  console.log(`Found ${unverifiedNippon.length} unverified Direct Growth schemes for Nippon in DB`);

  const parserMod = await import('../src/scraper/excelParser.js');
  const parseDisclosureWorkbook = parserMod.parseDisclosureWorkbook;

  const matches = [];
  for (const f of unverifiedNippon) {
    // Search sheetToName for matching scheme
    for (const [sheet, sheetFullName] of sheetToName.entries()) {
      // Normalize names for comparison
      const cleanDb = f.schemeName.toLowerCase().replace(/[^a-z0-9]/g, ' ');
      const cleanWb = sheetFullName.toLowerCase().replace(/[^a-z0-9]/g, ' ');
      
      // Match keywords
      const dbKeywords = cleanDb.replace(/nippon\s+india|fund|direct|growth|plan/g, '').trim().split(/\s+/).filter(w => w.length > 2);
      if (dbKeywords.length > 0 && dbKeywords.every(w => cleanWb.includes(w))) {
        // Try parsing sheet
        try {
          const parsed = parseDisclosureWorkbook(path.resolve(__dirname, '../data/verified-disclosures/NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls'), {
            sheetName: sheet,
            defaultPortfolioMonth: '2026-09-30'
          });
          const sumWeight = parsed.holdings.reduce((s, h) => s + h.percentageOfNav, 0);
          matches.push({
            schemeCode: f.schemeCode,
            dbName: f.schemeName,
            sheet,
            wbName: sheetFullName.slice(0, 45),
            holdings: parsed.holdings.length,
            sumWeight: sumWeight.toFixed(3),
            aumCr: parsed.metadata.disclosedAumCrores,
            benchmark: parsed.metadata.benchmark
          });
        } catch (err) {
          // parse failed
        }
        break;
      }
    }
  }

  console.log(`\nMatched ${matches.length} candidate Nippon schemes with workbook:`);
  console.table(matches);

  await prisma.$disconnect();
}

main().catch(console.error);
