const xlsx = require('../backend/node_modules/xlsx');
const path = require('path');
const { PrismaClient } = require('../backend/node_modules/@prisma/client');
const prisma = new PrismaClient();

function cleanSchemeName(name) {
  return (name || '')
    .replace(/^DSP\s+/i, '')
    .replace(/\s*-\s*Direct.*$/i, '')
    .replace(/\s*-\s*Regular.*$/i, '')
    .replace(/\s*-\s*Growth.*$/i, '')
    .replace(/\s*-\s*IDCW.*$/i, '')
    .replace(/\s*-\s*Dividend.*$/i, '')
    .replace(/\s*-\s*Payout.*$/i, '')
    .replace(/\s*-\s*Reinvestment.*$/i, '')
    .replace(/\s*Plan.*$/i, '')
    .replace(/\(.*\)/g, '')
    .replace(/[^a-z0-9]/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

async function testDsp() {
  const filePath = path.resolve('backend/data/verified-disclosures/12_dsp_statutory_debt_2026_10.xlsx');
  const wb = xlsx.readFile(filePath);
  const sheetMap = new Map();
  for (const sName of wb.SheetNames) {
    const ws = wb.Sheets[sName];
    const rows = xlsx.utils.sheet_to_json(ws, { header: 1, defval: '' });
    if (rows[0]) {
      const title = rows[0].find(c => String(c).trim().length > 3) || sName;
      sheetMap.set(sName, String(title).trim());
    }
  }

  const dbSchemes = await prisma.mutualFund.findMany({
    where: { amc: { code: 'dsp-mf' } }
  });

  const resolved = [];
  for (const scheme of dbSchemes) {
    const cleanDb = cleanSchemeName(scheme.schemeName);
    for (const [sheetName, rawTitle] of sheetMap.entries()) {
      const cleanTitle = cleanSchemeName(rawTitle);
      if (cleanDb === cleanTitle || cleanDb.includes(cleanTitle) || cleanTitle.includes(cleanDb)) {
        resolved.push({
          schemeCode: scheme.schemeCode,
          schemeName: scheme.schemeName,
          sheetName,
          title: rawTitle
        });
        break;
      }
    }
  }

  console.log(`DSP Total DB schemes: ${dbSchemes.length}`);
  console.log(`DSP Resolved candidate mappings: ${resolved.length}`);
  const uniqueSheets = new Set(resolved.map(r => r.sheetName));
  console.log(`Unique sheets matched: ${uniqueSheets.size} / ${sheetMap.size}`);
  console.log('Sample resolved:');
  resolved.slice(0, 10).forEach(r => console.log(`  ${r.schemeCode} | ${r.sheetName} | ${r.schemeName}`));
}

testDsp().catch(console.error).finally(() => prisma.$disconnect());
