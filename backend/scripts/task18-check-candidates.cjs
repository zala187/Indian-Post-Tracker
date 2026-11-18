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

async function checkCandidates() {
  const candidates = [
    { amfi: '152033', name: 'Nippon India Innovation Fund', file: 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls', sheet: 'IT', type: 'NIPPON' },
    { amfi: '153693', name: 'Nippon India MNC Fund', file: 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls', sheet: 'MC', type: 'NIPPON' },
    { amfi: '150187', name: 'Baroda BNP Paribas Large Cap Fund', file: '69_baroda_bnpparibas_2024_09.xls', sheet: 'T0ME04', type: 'BARODA' },
    { amfi: '150264', name: 'Baroda BNP Paribas Focused Fund', file: '69_baroda_bnpparibas_2024_09.xls', sheet: 'T0ME20', type: 'BARODA' },
    { amfi: '150387', name: 'Baroda BNP Paribas Flexi Cap Fund', file: '69_baroda_bnpparibas_2024_09.xls', sheet: 'T0ME25', type: 'BARODA' },
    { amfi: '152128', name: 'Baroda BNP Paribas Small Cap Fund', file: '69_baroda_bnpparibas_2024_09.xls', sheet: 'T0ME32', type: 'BARODA' },
    { amfi: '145396', name: 'Baroda BNP Paribas Balanced Advantage Fund', file: '69_baroda_bnpparibas_2024_09.xls', sheet: 'YR48', type: 'BARODA' }
  ];

  for (const c of candidates) {
    console.log(`\n================================================================================`);
    console.log(`ANALYZING CANDIDATE: [${c.amfi}] ${c.name}`);
    console.log(`Workbook: ${c.file} | Sheet: ${c.sheet}`);
    console.log(`================================================================================`);

    const dbFund = await prisma.mutualFund.findUnique({
      where: { schemeCode: c.amfi },
      include: { amc: true }
    });

    if (!dbFund) {
      console.log(`ERROR: Scheme ${c.amfi} NOT FOUND in database!`);
      continue;
    }

    console.log(`DB Record:`);
    console.log(`  ID: ${dbFund.id}`);
    console.log(`  Scheme Code: ${dbFund.schemeCode}`);
    console.log(`  Scheme Name: ${dbFund.schemeName}`);
    console.log(`  ISIN: ${dbFund.isin}`);
    console.log(`  Plan: ${dbFund.planType} | Option: ${dbFund.optionType}`);
    console.log(`  AMC: ${dbFund.amc.name}`);
    console.log(`  Status: ${dbFund.portfolioStatus}`);

    const filePath = path.join(baseDataDir, c.file);
    const wb = xlsx.readFile(filePath);
    const sheet = wb.Sheets[c.sheet];
    const rows = xlsx.utils.sheet_to_json(sheet, { header: 1 });

    console.log(`Sheet Details:`);
    console.log(`  Total rows: ${rows.length}`);
    console.log(`  Row 0: ${JSON.stringify(rows[0])}`);
    console.log(`  Row 1: ${JSON.stringify(rows[1])}`);
    console.log(`  Row 2: ${JSON.stringify(rows[2])}`);
    console.log(`  Row 3: ${JSON.stringify(rows[3])}`);

    // Parse holdings based on type
    const holdings = [];
    let grandTotalMVal = null;
    let grandTotalPct = null;

    if (c.type === 'NIPPON') {
      // NIMF layout: Col 1 is ISIN, Col 2 is Name, Col 4 is Qty, Col 5 is MVal, Col 6 is %
      for (let r = 4; r < rows.length; r++) {
        const row = rows[r] || [];
        const isin = String(row[1] || '').trim();
        const name = String(row[2] || '').trim();
        const mval = typeof row[5] === 'number' ? row[5] : null;
        const pct = typeof row[6] === 'number' ? row[6] : null;

        if (name.toLowerCase().includes('grand total')) {
          grandTotalMVal = row[5];
          grandTotalPct = row[6];
        }

        if (isin.startsWith('IN') || isin.startsWith('SYN-') || name.includes('Triparty') || name.includes('Cash Margin')) {
          holdings.push({ rowIdx: r, isin, name, mval, pct });
        }
      }
    } else if (c.type === 'BARODA') {
      // Baroda layout: Col 1 is Name, Col 3 is ISIN, Col 5 is Qty, Col 6 is MVal, Col 7 is %
      for (let r = 4; r < rows.length; r++) {
        const row = rows[r] || [];
        const name = String(row[1] || '').trim();
        const isin = String(row[3] || '').trim();
        const mval = typeof row[6] === 'number' ? row[6] : null;
        const pct = typeof row[7] === 'number' ? row[7] : null;

        if (name.toLowerCase().includes('grand total') || String(row[2] || '').toLowerCase().includes('grand total')) {
          grandTotalMVal = row[6];
          grandTotalPct = row[7];
        }

        if (isin.startsWith('IN') || isin.startsWith('SYN-') || name.includes('TREPS') || name.includes('Reverse Repo') || name.includes('Net Current Assets')) {
          holdings.push({ rowIdx: r, isin: isin || 'SYN-BARODA-CASH', name, mval, pct });
        }
      }
    }

    console.log(`Holdings Extracted: ${holdings.length}`);
    const pctSum = holdings.reduce((s, h) => s + (h.pct ? h.pct * 100 : 0), 0);
    const mvalSum = holdings.reduce((s, h) => s + (h.mval || 0), 0);
    console.log(`Holdings % Sum: ${pctSum.toFixed(4)}% | Market Value Sum: ₹${mvalSum.toFixed(2)} Lakhs (₹${(mvalSum/100).toFixed(2)} Cr)`);
    console.log(`Grand Total Row in Sheet: MVal = ${grandTotalMVal}, % = ${grandTotalPct}`);
  }

  await prisma.$disconnect();
}

checkCandidates().catch(e => {
  console.error(e);
  process.exit(1);
});
