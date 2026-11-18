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

async function testCandidates() {
  console.log('=== CANDIDATE SCHEME VERIFICATION ===');

  // Let's test a list of candidate names in mf_tracker_v2
  const candidateSearches = [
    { amc: 'Nippon', search: 'Nippon India Innovation Fund', sheet: 'IT', file: 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls' },
    { amc: 'Nippon', search: 'Nippon India Balanced Advantage Fund', sheet: 'NE', file: 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls' },
    { amc: 'Nippon', search: 'Nippon India Aggressive Hybrid Fund', sheet: 'SH', file: 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls' },
    { amc: 'Baroda', search: 'Baroda BNP Paribas Large Cap Fund', sheet: 'T0ME04', file: '69_baroda_bnpparibas_2024_09.xls' },
    { amc: 'Baroda', search: 'Baroda BNP Paribas Focused Fund', sheet: 'T0ME20', file: '69_baroda_bnpparibas_2024_09.xls' },
    { amc: 'Baroda', search: 'Baroda BNP Paribas Flexi Cap Fund', sheet: 'T0ME25', file: '69_baroda_bnpparibas_2024_09.xls' },
    { amc: 'Baroda', search: 'Baroda BNP Paribas Small Cap Fund', sheet: 'T0ME32', file: '69_baroda_bnpparibas_2024_09.xls' },
    { amc: 'Baroda', search: 'Baroda BNP Paribas Balanced Advantage Fund', sheet: 'YR48', file: '69_baroda_bnpparibas_2024_09.xls' }
  ];

  for (const c of candidateSearches) {
    const funds = await prisma.mutualFund.findMany({
      where: {
        schemeName: { contains: c.search, mode: 'insensitive' },
        planType: 'Direct',
        optionType: 'Growth'
      },
      select: {
        id: true,
        schemeCode: true,
        schemeName: true,
        isin: true,
        portfolioStatus: true
      }
    });

    console.log(`\nCandidate: [${c.amc}] "${c.search}"`);
    console.log(`Matching direct growth schemes in DB: ${funds.length}`);
    funds.forEach(f => {
      console.log(`  -> AMFI: [${f.schemeCode}] ID: ${f.id} | ISIN: ${f.isin} | Status: ${f.portfolioStatus} | Name: "${f.schemeName}"`);
    });

    // Inspect the sheet
    const filePath = path.join(baseDataDir, c.file);
    const wb = xlsx.readFile(filePath);
    const sheet = wb.Sheets[c.sheet];
    if (sheet) {
      const rows = xlsx.utils.sheet_to_json(sheet, { header: 1 });
      const row0 = rows[0] ? rows[0].filter(Boolean).join(' | ') : '';
      const row1 = rows[1] ? rows[1].filter(Boolean).join(' | ') : '';
      const row2 = rows[2] ? rows[2].filter(Boolean).join(' | ') : '';
      const row3 = rows[3] ? rows[3].filter(Boolean).join(' | ') : '';
      console.log(`  Sheet "${c.sheet}" Rows:`);
      console.log(`    Row 0: ${row0.substring(0, 100)}`);
      console.log(`    Row 1: ${row1.substring(0, 100)}`);
      console.log(`    Row 2: ${row2.substring(0, 100)}`);
      console.log(`    Row 3: ${row3.substring(0, 100)}`);

      // Count holdings
      let hCount = 0;
      let totalMVal = 0;
      let totalPct = 0;
      for (let r = 0; r < rows.length; r++) {
        const row = rows[r] || [];
        const isin = String(row[1] || '').trim();
        if (isin.startsWith('IN')) {
          hCount++;
        }
      }
      console.log(`    ISIN-backed holdings count: ${hCount}`);
    } else {
      console.log(`  Sheet "${c.sheet}" NOT FOUND!`);
    }
  }

  await prisma.$disconnect();
}

testCandidates().catch(e => {
  console.error(e);
  process.exit(1);
});
