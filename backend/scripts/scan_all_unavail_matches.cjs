const { PrismaClient } = require('@prisma/client');
const xlsx = require('xlsx');
const path = require('path');
const fs = require('fs');

const prisma = new PrismaClient({
  datasources: { db: { url: 'postgresql://postgres:7043@localhost:5432/mf_tracker_task4_isolated?schema=public' } }
});

const dir = path.join(__dirname, '../data/verified-disclosures');

async function main() {
  const files = fs.readdirSync(dir).filter(f => f.endsWith('.xlsx') || f.endsWith('.xls'));
  const unavail = await prisma.mutualFund.findMany({
    where: { portfolioStatus: 'PORTFOLIO_UNAVAILABLE' },
    select: { id: true, schemeCode: true, schemeName: true, isin: true, amc: { select: { code: true, name: true } } }
  });

  console.log(`Checking ${files.length} workbooks against ${unavail.length} unavailable schemes...`);

  const matches = [];

  for (const f of files) {
    try {
      const wb = xlsx.readFile(path.join(dir, f));
      for (const s of wb.SheetNames) {
        const ws = wb.Sheets[s];
        // Read text from first 10 rows
        const headerTexts = [];
        for (let r = 0; r < 10; r++) {
          for (let c = 0; c < 6; c++) {
            const cell = ws[xlsx.utils.encode_cell({r, c})];
            if (cell && cell.v) headerTexts.push(String(cell.v).toUpperCase());
          }
        }
        const combined = headerTexts.join(' ');

        for (const u of unavail) {
          const sNameUpper = u.schemeName.toUpperCase();
          if (combined.includes(sNameUpper) || (u.isin && combined.includes(u.isin))) {
            matches.push({
              file: f,
              sheet: s,
              schemeCode: u.schemeCode,
              schemeName: u.schemeName,
              isin: u.isin,
              amc: u.amc.code
            });
          }
        }
      }
    } catch (e) {
      // skip unreadable
    }
  }

  console.log(`Found ${matches.length} matching unverified schemes across files:`);
  console.log(JSON.stringify(matches, null, 2));

  await prisma.$disconnect();
}

main().catch(console.error);
