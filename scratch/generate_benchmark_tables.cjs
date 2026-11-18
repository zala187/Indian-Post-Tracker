const { PrismaClient } = require('../backend/node_modules/@prisma/client');
const fs = require('fs');
const path = require('path');
const xlsx = require('../backend/node_modules/xlsx');
const prisma = new PrismaClient();

async function generateBenchmarkAudit() {
  const dryRunFile = path.resolve('backend/data/backups/task25_dry_run_results.json');
  const dryRunData = JSON.parse(fs.readFileSync(dryRunFile, 'utf8'));
  const benchUpdates = dryRunData.updates.filter(u => u.field === 'benchmark');

  console.log(`Total benchmark updates: ${benchUpdates.length}`);

  // Fetch current DB values to confirm
  const dbFunds = await prisma.mutualFund.findMany({
    where: { id: { in: benchUpdates.map(u => u.id) } },
    select: { id: true, schemeCode: true, schemeName: true, benchmark: true, amc: { select: { code: true } } }
  });
  const dbMap = new Map(dbFunds.map(f => [f.id, f]));

  const tata = [];
  const dsp = [];
  const quantum = [];
  const sbi = [];

  for (const u of benchUpdates) {
    const dbf = dbMap.get(u.id);
    const item = {
      code: u.schemeCode,
      name: u.schemeName,
      dbBenchmark: dbf ? dbf.benchmark : 'NOT_FOUND',
      sourceDoc: u.source,
      type: u.source.includes('Verified Umbrella') ? 'INHERITED_FROM_PARENT' : 'DIRECTLY_SOURCED',
      verified: dbf && dbf.benchmark === u.newVal ? 'VERIFIED_MATCH' : 'MISMATCH'
    };
    if (u.amc === 'tata-mf') tata.push(item);
    else if (u.amc === 'dsp-mf') dsp.push(item);
    else if (u.amc === 'quantum-mf') quantum.push(item);
    else if (u.amc === 'sbi-mf') sbi.push(item);
  }

  console.log(`Tata: ${tata.length} | Verified: ${tata.filter(x => x.verified === 'VERIFIED_MATCH').length}`);
  console.log(`DSP: ${dsp.length} | Verified: ${dsp.filter(x => x.verified === 'VERIFIED_MATCH').length}`);
  console.log(`Quantum: ${quantum.length} | Verified: ${quantum.filter(x => x.verified === 'VERIFIED_MATCH').length}`);
  console.log(`SBI: ${sbi.length} | Verified: ${sbi.filter(x => x.verified === 'VERIFIED_MATCH').length}`);

  // Write full JSON audit of all 431 benchmark records for reference
  fs.writeFileSync('scratch/all_431_benchmarks_audit.json', JSON.stringify({
    summary: { total: benchUpdates.length, tata: tata.length, dsp: dsp.length, quantum: quantum.length, sbi: sbi.length },
    tata, dsp, quantum, sbi
  }, null, 2));

  console.log('Saved scratch/all_431_benchmarks_audit.json');
}

generateBenchmarkAudit().catch(console.error).finally(() => prisma.$disconnect());
