const xlsx = require('../backend/node_modules/xlsx');
const path = require('path');
const { PrismaClient } = require('../backend/node_modules/@prisma/client');
const prisma = new PrismaClient();

function clean(name) {
  return (name || '')
    .replace(/^Quantum\s+/i, '')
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

async function testQuantum() {
  const filePath = path.resolve('backend/data/verified-disclosures/21_quantum_all_schemes_2026_10.xlsx');
  const wb = xlsx.readFile(filePath);
  const wsIdx = wb.Sheets['Index'];
  const idxRows = xlsx.utils.sheet_to_json(wsIdx, { header: 1, defval: '' });
  const sheetMap = new Map();
  for (let i = 10; i < idxRows.length; i++) {
    const sName = idxRows[i][1];
    const sCode = idxRows[i][2];
    if (sName && sCode) {
      sheetMap.set(String(sCode).trim(), String(sName).trim());
    }
  }

  const dbSchemes = await prisma.mutualFund.findMany({
    where: { amc: { code: 'quantum-mf' } }
  });

  const resolved = [];
  for (const scheme of dbSchemes) {
    const cleanDb = clean(scheme.schemeName);
    for (const [sheetCode, rawTitle] of sheetMap.entries()) {
      const cleanTitle = clean(rawTitle);
      if (cleanDb === cleanTitle || cleanDb.includes(cleanTitle) || cleanTitle.includes(cleanDb)) {
        resolved.push({
          schemeCode: scheme.schemeCode,
          schemeName: scheme.schemeName,
          sheetCode,
          title: rawTitle
        });
        break;
      }
    }
  }

  console.log(`Quantum Total DB schemes: ${dbSchemes.length}`);
  console.log(`Quantum Resolved candidate mappings: ${resolved.length}`);
  const uniqueSheets = new Set(resolved.map(r => r.sheetCode));
  console.log(`Unique sheets matched: ${uniqueSheets.size} / ${sheetMap.size}`);
  console.log('Sample resolved:');
  resolved.slice(0, 15).forEach(r => console.log(`  ${r.schemeCode} | ${r.sheetCode.padEnd(8)} | ${r.schemeName}`));
}

testQuantum().catch(console.error).finally(() => prisma.$disconnect());
