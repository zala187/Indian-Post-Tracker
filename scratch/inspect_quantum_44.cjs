const { PrismaClient } = require('../backend/node_modules/@prisma/client');
const xlsx = require('../backend/node_modules/xlsx');
const path = require('path');
const fs = require('fs');
const prisma = new PrismaClient();

async function inspectQuantum44() {
  const qPath = path.resolve('backend/data/verified-disclosures/21_quantum_all_schemes_2026_10.xlsx');
  const wb = xlsx.readFile(qPath);
  console.log('Quantum Sheet Names:', wb.SheetNames);

  // Fetch all 44 Quantum schemes from DB
  const funds = await prisma.mutualFund.findMany({
    where: { amc: { code: 'quantum-mf' } },
    select: {
      id: true,
      schemeCode: true,
      schemeName: true,
      planType: true,
      optionType: true,
      benchmark: true,
      portfolioStatus: true,
      isin: true
    },
    orderBy: { schemeCode: 'asc' }
  });

  console.log(`\nTotal Quantum schemes in DB: ${funds.length}`);

  // Inspect sheets to see benchmarks and reporting period
  const sheetSummary = {};
  for (const sName of wb.SheetNames) {
    const ws = wb.Sheets[sName];
    const rows = xlsx.utils.sheet_to_json(ws, { header: 1, defval: '' });
    let dateLine = '';
    let schemeHeader = '';
    let tier1Bench = '';
    for (let r = 0; r < Math.min(rows.length, 30); r++) {
      const line = (rows[r] || []).join(' ');
      if (/period ended|as on/i.test(line) && !dateLine) dateLine = line.trim();
      if (/quantum/i.test(line) && !schemeHeader && r < 10) schemeHeader = line.trim();
    }
    for (let r = 0; r < rows.length; r++) {
      const line = (rows[r] || []).join(' ');
      if (/Tier I Benchmark|Benchmark Riskometer/i.test(line)) {
        tier1Bench = line.trim();
        break;
      }
    }
    sheetSummary[sName] = { dateLine, schemeHeader, tier1Bench, rowCount: rows.length };
  }

  console.log('\nQuantum Sheet Analysis:');
  console.table(Object.entries(sheetSummary).map(([s, info]) => ({
    sheet: s,
    date: info.dateLine.slice(0, 60),
    bench: info.tier1Bench.slice(0, 60),
    rows: info.rowCount
  })));

  // Write out all 44 schemes with their mapping
  fs.writeFileSync('scratch/quantum_44_reconciled.json', JSON.stringify(funds, null, 2));
  console.log('Saved scratch/quantum_44_reconciled.json');
}

inspectQuantum44().catch(console.error).finally(() => prisma.$disconnect());
