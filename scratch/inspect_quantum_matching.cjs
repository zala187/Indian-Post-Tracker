const xlsx = require('../backend/node_modules/xlsx');
const path = require('path');
const { PrismaClient } = require('../backend/node_modules/@prisma/client');
const prisma = new PrismaClient();

async function inspectQuantum() {
  const qFunds = await prisma.mutualFund.findMany({ where: { amc: { code: 'quantum-mf' } } });
  console.log('Quantum DB schemes:');
  qFunds.forEach(f => console.log(`  ${f.schemeCode} | ${f.schemeName} | ${f.planType} | ${f.optionType}`));

  const qwb = xlsx.readFile('backend/data/verified-disclosures/21_quantum_all_schemes_2026_10.xlsx');
  console.log('\nQuantum Sheet Names:', qwb.SheetNames);
  for (const sName of qwb.SheetNames) {
    if (sName === 'Index') continue;
    const ws = qwb.Sheets[sName];
    const rows = xlsx.utils.sheet_to_json(ws, { header: 1, defval: '' });
    // find scheme title row
    let sTitle = '';
    for (let r = 0; r < 8; r++) {
      const line = (rows[r] || []).join(' ');
      if (/Quantum.*Fund/i.test(line) || /Quantum.*ETF/i.test(line)) {
        sTitle = line;
        break;
      }
    }
    const cleanTitle = sTitle.split('(')[0].trim();
    // match
    const m = qFunds.filter(f => {
      const dbN = f.schemeName.toLowerCase().replace(/[^a-z0-9]/g, '');
      const sN = cleanTitle.toLowerCase().replace(/[^a-z0-9]/g, '');
      return dbN.includes(sN) || sN.includes(dbN);
    });
    console.log(`Sheet: ${sName.padEnd(10)} | Title: ${cleanTitle.padEnd(35)} | DB matches: ${m.length} (${m.map(x => x.schemeCode).join(', ')})`);
  }
}

inspectQuantum().catch(console.error).finally(() => prisma.$disconnect());
