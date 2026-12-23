const xlsx = require('xlsx');
const fs = require('fs');
const path = require('path');
const { PrismaClient } = require('@prisma/client');

const TEST_DB_URL = 'postgresql://postgres:7043@localhost:5432/mf_tracker_task4_isolated?schema=public';
const prisma = new PrismaClient({ datasources: { db: { url: TEST_DB_URL } } });

async function inspectZerodhaWorkbooks() {
  const dir = 'backend/data/verified-disclosures';
  const files = fs.readdirSync(dir).filter(f => f.startsWith('49_zerodha_'));

  for (const f of files) {
    const filePath = path.join(dir, f);
    const wb = xlsx.readFile(filePath);
    const firstSheet = wb.Sheets[wb.SheetNames[0]];
    const rows = xlsx.utils.sheet_to_json(firstSheet, { header: 1 });
    const header = rows.slice(0, 5).flat().filter(Boolean).join(' | ');

    console.log(`\n========================================`);
    console.log(`File: ${f} (${rows.length} rows)`);
    console.log(`Header snippet: ${header.substring(0, 150)}`);

    // Let's search for scheme name in DB
    const schemes = await prisma.mutualFund.findMany({
      where: { amcId: 49 },
      select: { id: true, schemeCode: true, schemeName: true, planType: true, optionType: true, portfolioStatus: true }
    });

    const matches = schemes.filter(s => {
      const sClean = s.schemeName.toLowerCase()
        .replace('zerodha case', '')
        .replace('fund', '')
        .replace('index', '')
        .trim();
      return sClean.length > 3 && header.toLowerCase().includes(sClean);
    });

    console.log(`Matching DB schemes (${matches.length}):`);
    matches.forEach(m => console.log(`  - [${m.id}] ${m.schemeCode} | ${m.schemeName} (${m.planType} ${m.optionType}) -> ${m.portfolioStatus}`));
  }

  await prisma.$disconnect();
}

inspectZerodhaWorkbooks().catch(console.error);
