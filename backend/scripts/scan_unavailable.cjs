const { PrismaClient } = require('@prisma/client');
const fs = require('fs');
const path = require('path');
const xlsx = require('xlsx');

const TEST_DB_URL = 'postgresql://postgres:7043@localhost:5432/mf_tracker_task4_isolated?schema=public';
const prisma = new PrismaClient({ datasources: { db: { url: TEST_DB_URL } } });

async function scanUnavailableAgainstAllFiles() {
  const unavailable = await prisma.mutualFund.findMany({
    where: { portfolioStatus: 'PORTFOLIO_UNAVAILABLE' },
    select: {
      id: true,
      schemeCode: true,
      schemeName: true,
      planType: true,
      optionType: true,
      amcId: true,
      amc: { select: { id: true, code: true, name: true } }
    }
  });

  console.log(`Total PORTFOLIO_UNAVAILABLE schemes in DB: ${unavailable.length}`);

  // Group by AMC
  const amcMap = new Map();
  for (const u of unavailable) {
    if (!amcMap.has(u.amc.code)) {
      amcMap.set(u.amc.code, { amc: u.amc, count: 0, schemes: [] });
    }
    const item = amcMap.get(u.amc.code);
    item.count++;
    item.schemes.push(u);
  }

  // Scan all files in backend/data/verified-disclosures
  const disclosuresDir = 'backend/data/verified-disclosures';
  const files = fs.readdirSync(disclosuresDir).filter(f => f.endsWith('.xlsx') || f.endsWith('.xls'));
  
  console.log(`Scanning ${files.length} disclosure files...`);

  const fileSchemes = [];
  for (const file of files) {
    const filePath = path.join(disclosuresDir, file);
    try {
      const wb = xlsx.readFile(filePath);
      fileSchemes.push({ file, sheets: wb.SheetNames });
    } catch (e) {
      // ignore
    }
  }

  // Let's check each file to see if any unavailable scheme matches
  for (const fsItem of fileSchemes) {
    for (const sheet of fsItem.sheets) {
      if (['Index', 'Contents', 'Summary'].includes(sheet)) continue;
      const matching = unavailable.filter(u => {
        const sName = u.schemeName.toLowerCase();
        const sheetLower = sheet.toLowerCase();
        return sheetLower.length > 3 && sName.includes(sheetLower);
      });
      if (matching.length > 0) {
        console.log(`File: ${fsItem.file} | Sheet: "${sheet}" matches ${matching.length} unavailable schemes!`);
        matching.slice(0, 3).forEach(m => console.log(`  - [${m.id}] ${m.schemeCode} | ${m.schemeName} (${m.amc.name})`));
      }
    }
  }

  await prisma.$disconnect();
}

scanUnavailableAgainstAllFiles().catch(console.error);
