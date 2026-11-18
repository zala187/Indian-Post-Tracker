const { PrismaClient } = require('../backend/node_modules/@prisma/client');
const fs = require('fs');
const path = require('path');
const xlsx = require('../backend/node_modules/xlsx');
const prisma = new PrismaClient();

async function main() {
  const d = require('./all_431_benchmarks_audit.json');
  const all431 = [...d.tata, ...d.dsp, ...d.quantum, ...d.sbi];
  console.log('Total in audit json:', all431.length);

  // Fetch planType and optionType from DB
  const codes = all431.map(x => x.code);
  const dbFunds = await prisma.mutualFund.findMany({
    where: { schemeCode: { in: codes } },
    select: {
      schemeCode: true,
      schemeName: true,
      planType: true,
      optionType: true,
      benchmark: true
    }
  });
  const dbMap = new Map(dbFunds.map(f => [f.schemeCode, f]));

  // Inspect Tata Excel sheet to get exact rows/headers
  // Tata: 71_tata_all_schemes_2024_09.xlsx
  const tataPath = path.resolve('backend/data/verified-disclosures/71_tata_all_schemes_2024_09.xlsx');
  let tataRows = [];
  if (fs.existsSync(tataPath)) {
    const wb = xlsx.readFile(tataPath);
    const ws = wb.Sheets['Tata Scheme Risk o Meter'];
    if (ws) {
      tataRows = xlsx.utils.sheet_to_json(ws, { header: 1, defval: '' });
      console.log('Tata Sheet [Tata Scheme Risk o Meter] total rows:', tataRows.length);
      console.log('Tata Row 0-2 headers:', tataRows.slice(0, 3));
    }
  }

  // Inspect Quantum Excel sheet
  const quantumPath = path.resolve('backend/data/verified-disclosures/Quantum-Monthly-Portfolio-Disclosure-September-2024.xlsx');
  let quantumWb;
  if (fs.existsSync(quantumPath)) {
    quantumWb = xlsx.readFile(quantumPath);
    console.log('Quantum sheets:', quantumWb.SheetNames);
  }

  // Inspect DSP Excel sheet / source
  // Let's check where DSP benchmark came from in task25_dry_run_results.json
  const dryRun = JSON.parse(fs.readFileSync('backend/data/backups/task25_dry_run_results.json', 'utf8'));
  const dspUpdates = dryRun.updates.filter(u => u.amc === 'dsp-mf' && u.field === 'benchmark');
  console.log('Sample DSP update source:', dspUpdates.slice(0, 3));

  await prisma.$disconnect();
}

main().catch(console.error);
