const { PrismaClient } = require('../backend/node_modules/@prisma/client');
const fs = require('fs');
const path = require('path');
const xlsx = require('../backend/node_modules/xlsx');
const prisma = new PrismaClient();

async function audit431Benchmarks() {
  console.log('======================================================================');
  console.log('     TASK 25A - SECTION 2: 431 NEWLY ADDED BENCHMARK RECORDS          ');
  console.log('======================================================================\n');

  const dryRunFile = path.resolve('backend/data/backups/task25_dry_run_results.json');
  const dryRunData = JSON.parse(fs.readFileSync(dryRunFile, 'utf8'));
  const benchUpdates = dryRunData.updates.filter(u => u.field === 'benchmark');

  console.log(`Total benchmark updates recorded: ${benchUpdates.length}`);

  // Summary by AMC
  const amcCounts = {};
  benchUpdates.forEach(u => {
    amcCounts[u.amc] = (amcCounts[u.amc] || 0) + 1;
  });
  console.log('\nBenchmark updates by AMC:');
  console.table(amcCounts);

  // Group by AMC and inspect sources
  console.log('\n--- 1. TATA MUTUAL FUND (217 Records) ---');
  const tataUpdates = benchUpdates.filter(u => u.amc === 'tata-mf');
  console.log(`Tata updates count: ${tataUpdates.length}`);
  const tataSample = tataUpdates.slice(0, 10).map(u => ({
    code: u.schemeCode,
    name: u.schemeName,
    benchmark: u.newVal,
    source: u.source
  }));
  console.table(tataSample);

  console.log('\n--- 2. DSP MUTUAL FUND (161 Records) ---');
  const dspUpdates = benchUpdates.filter(u => u.amc === 'dsp-mf');
  console.log(`DSP updates count: ${dspUpdates.length}`);
  const dspSample = dspUpdates.slice(0, 10).map(u => ({
    code: u.schemeCode,
    name: u.schemeName,
    benchmark: u.newVal,
    source: u.source
  }));
  console.table(dspSample);

  console.log('\n--- 3. QUANTUM MUTUAL FUND (44 Records) ---');
  const qUpdates = benchUpdates.filter(u => u.amc === 'quantum-mf');
  console.log(`Quantum updates count: ${qUpdates.length}`);
  const qSample = qUpdates.slice(0, 10).map(u => ({
    code: u.schemeCode,
    name: u.schemeName,
    benchmark: u.newVal,
    source: u.source
  }));
  console.table(qSample);

  console.log('\n--- 4. UMBRELLA COMPANIONS (9 Records) ---');
  const compUpdates = benchUpdates.filter(u => !['tata-mf', 'dsp-mf', 'quantum-mf'].includes(u.amc));
  console.log(`Companion updates count: ${compUpdates.length}`);
  console.table(compUpdates.map(u => ({
    code: u.schemeCode,
    name: u.schemeName,
    amc: u.amc,
    benchmark: u.newVal,
    source: u.source
  })));

  // 5. Check Tata September 2024 benchmarks against SEBI Tier 1 regulations and latest standards
  console.log('\n--- 5. TATA BENCHMARK INTEGRITY & CONFLICT AUDIT ---');
  const tataWb = xlsx.readFile(path.resolve('backend/data/verified-disclosures/71_tata_all_schemes_2024_09.xlsx'));
  const tataWs = tataWb.Sheets['Tata Scheme Risk o Meter'];
  const tataRows = xlsx.utils.sheet_to_json(tataWs, { header: 1, defval: '' });
  
  console.log(`Tata statutory sheet date: As of 30th September 2024 (Row 1: "${tataRows[1][0]}")`);
  
  // Inspect unique benchmarks assigned to Tata
  const uniqueTataBench = new Set(tataUpdates.map(u => u.newVal));
  console.log(`Unique benchmarks across Tata schemes: ${uniqueTataBench.size}`);
  console.log('Sample unique benchmarks:', Array.from(uniqueTataBench).slice(0, 15));

  // Check if any Tata benchmarks conflict with SEBI Tier 1 mandates
  // E.g. Arbitrage -> Nifty 50 Arbitrage; ELSS -> Nifty 500; Large Cap -> NIFTY 100/Sensex
  const conflictChecks = [];
  tataUpdates.forEach(u => {
    const s = u.schemeName.toLowerCase();
    const b = u.newVal.toLowerCase();
    if (s.includes('arbitrage') && !b.includes('arbitrage')) {
      conflictChecks.push({ scheme: u.schemeName, bench: u.newVal, issue: 'Expected Arbitrage index' });
    }
    if (s.includes('liquid') && !b.includes('liquid')) {
      conflictChecks.push({ scheme: u.schemeName, bench: u.newVal, issue: 'Expected Liquid index' });
    }
    if (s.includes('overnight') && !b.includes('overnight') && !b.includes('1d rate')) {
      conflictChecks.push({ scheme: u.schemeName, bench: u.newVal, issue: 'Expected Overnight index' });
    }
    if (s.includes('elss') && !b.includes('500') && !b.includes('200')) {
      conflictChecks.push({ scheme: u.schemeName, bench: u.newVal, issue: 'Expected broad market index' });
    }
  });

  console.log(`\nPotential conflicting / anomalous Tata benchmarks flagged: ${conflictChecks.length}`);
  if (conflictChecks.length > 0) {
    console.table(conflictChecks);
  }
}

audit431Benchmarks().catch(console.error).finally(() => prisma.$disconnect());
