const { PrismaClient } = require('../node_modules/@prisma/client');
const xlsx = require('../node_modules/xlsx');
const path = require('path');
const fs = require('fs');

const prisma = new PrismaClient();
const disclosuresDir = path.resolve(__dirname, '../data/verified-disclosures');

async function dryRun() {
  console.log('======================================================================');
  console.log('          TASK 25: COMPREHENSIVE ENRICHMENT DRY-RUN                   ');
  console.log('======================================================================\n');

  const updates = [];
  const skipped = [];

  // -------------------------------------------------------------
  // 1. TATA BENCHMARKS
  // -------------------------------------------------------------
  console.log('--- Evaluating Tata Mutual Fund Benchmarks ---');
  const tataWb = xlsx.readFile(path.join(disclosuresDir, '71_tata_all_schemes_2024_09.xlsx'));
  const tataWs = tataWb.Sheets['Tata Scheme Risk o Meter'];
  const tataRows = xlsx.utils.sheet_to_json(tataWs, { header: 1, defval: '' });
  const tataBenchMap = new Map();
  for (let r = 3; r < tataRows.length; r++) {
    const row = tataRows[r];
    const sName = String(row[1] || '').trim();
    const bench = String(row[3] || '').trim();
    if (sName && bench) {
      tataBenchMap.set(sName.toLowerCase(), bench);
    }
  }

  // Alias map for slight naming variations
  const tataAliases = {
    'tata mid cap fund': 'tata mid cap growth fund',
    'tata short term fund': 'tata short term bond fund'
  };

  const tataFunds = await prisma.mutualFund.findMany({
    where: { amc: { code: 'tata-mf' }, portfolioStatus: 'PORTFOLIO_VERIFIED' }
  });

  let tataUpdated = 0;
  for (const fund of tataFunds) {
    const cleanName = fund.schemeName.toLowerCase()
      .replace(/\s*-\s*direct.*$/i, '')
      .replace(/\s*-\s*regular.*$/i, '')
      .replace(/\s*-\s*growth.*$/i, '')
      .replace(/\s*-\s*idcw.*$/i, '')
      .trim();

    let targetKey = cleanName;
    if (tataAliases[cleanName]) targetKey = tataAliases[cleanName];

    let bench = tataBenchMap.get(targetKey) || tataBenchMap.get(fund.schemeName.toLowerCase());
    if (bench) {
      updates.push({
        id: fund.id,
        schemeCode: fund.schemeCode,
        schemeName: fund.schemeName,
        amc: 'tata-mf',
        field: 'benchmark',
        oldVal: fund.benchmark,
        newVal: bench,
        source: '71_tata_all_schemes_2024_09.xlsx [Tata Scheme Risk o Meter]'
      });
      tataUpdated++;
    } else {
      skipped.push({
        id: fund.id,
        schemeCode: fund.schemeCode,
        schemeName: fund.schemeName,
        amc: 'tata-mf',
        field: 'benchmark',
        reason: 'No matching scheme in Tata Scheme Risk o Meter sheet'
      });
    }
  }
  console.log(`Tata: ${tataUpdated} / ${tataFunds.length} eligible for benchmark enrichment.`);

  // -------------------------------------------------------------
  // 2. DSP BENCHMARKS
  // -------------------------------------------------------------
  console.log('\n--- Evaluating DSP Mutual Fund Benchmarks ---');
  const dspWb = xlsx.readFile(path.join(disclosuresDir, '12_dsp_statutory_debt_2026_10.xlsx'));
  const dspBenchMap = new Map();
  dspWb.SheetNames.forEach(sName => {
    const ws = dspWb.Sheets[sName];
    const rows = xlsx.utils.sheet_to_json(ws, { header: 1, defval: '' });
    for (let r = 0; r < rows.length; r++) {
      const line = rows[r].join(' ');
      if (/Benchmark Riskometer:\s*(.+)/i.test(line)) {
        const match = line.match(/Benchmark Riskometer:\s*(.+)/i);
        if (match) {
          dspBenchMap.set(sName.toUpperCase(), match[1].trim());
          break;
        }
      }
    }
  });

  const dspFunds = await prisma.mutualFund.findMany({
    where: { amc: { code: 'dsp-mf' }, portfolioStatus: 'PORTFOLIO_VERIFIED' },
    include: { syncLogs: { where: { status: 'SUCCESS' }, orderBy: { id: 'desc' }, take: 1 } }
  });

  let dspUpdated = 0;
  for (const fund of dspFunds) {
    const lastLog = fund.syncLogs[0];
    if (lastLog && lastLog.source) {
      const match = lastLog.source.match(/\[([A-Z0-9\s_-]+)\]/);
      if (match) {
        const sheet = match[1].trim().toUpperCase();
        const bench = dspBenchMap.get(sheet);
        if (bench) {
          updates.push({
            id: fund.id,
            schemeCode: fund.schemeCode,
            schemeName: fund.schemeName,
            amc: 'dsp-mf',
            field: 'benchmark',
            oldVal: fund.benchmark,
            newVal: bench,
            source: `12_dsp_statutory_debt_2026_10.xlsx [${sheet}]`
          });
          dspUpdated++;
          continue;
        }
      }
    }
    skipped.push({
      id: fund.id,
      schemeCode: fund.schemeCode,
      schemeName: fund.schemeName,
      amc: 'dsp-mf',
      field: 'benchmark',
      reason: 'Could not resolve source sheet from sync logs'
    });
  }
  console.log(`DSP: ${dspUpdated} / ${dspFunds.length} eligible for benchmark enrichment.`);

  // -------------------------------------------------------------
  // 3. QUANTUM BENCHMARKS
  // -------------------------------------------------------------
  console.log('\n--- Evaluating Quantum Mutual Fund Benchmarks ---');
  const qWb = xlsx.readFile(path.join(disclosuresDir, '21_quantum_all_schemes_2026_10.xlsx'));
  const qBenchMap = new Map();
  qWb.SheetNames.forEach(sName => {
    const ws = qWb.Sheets[sName];
    const rows = xlsx.utils.sheet_to_json(ws, { header: 1, defval: '' });
    for (let r = 0; r < rows.length; r++) {
      const line = rows[r].join(' ');
      if (/Tier I Benchmark Riskometer - (.+)/i.test(line)) {
        const match = line.match(/Tier I Benchmark Riskometer - (.+)/i);
        if (match) {
          qBenchMap.set(sName.toUpperCase(), match[1].trim());
          break;
        }
      }
    }
  });

  const qFunds = await prisma.mutualFund.findMany({
    where: { amc: { code: 'quantum-mf' }, portfolioStatus: 'PORTFOLIO_VERIFIED' },
    include: { syncLogs: { where: { status: 'SUCCESS' }, orderBy: { id: 'desc' }, take: 1 } }
  });

  let qUpdated = 0;
  for (const fund of qFunds) {
    const lastLog = fund.syncLogs[0];
    if (lastLog && lastLog.source) {
      const match = lastLog.source.match(/\[([A-Z0-9\s_-]+)\]/);
      if (match) {
        const sheet = match[1].trim().toUpperCase();
        const bench = qBenchMap.get(sheet);
        if (bench) {
          updates.push({
            id: fund.id,
            schemeCode: fund.schemeCode,
            schemeName: fund.schemeName,
            amc: 'quantum-mf',
            field: 'benchmark',
            oldVal: fund.benchmark,
            newVal: bench,
            source: `21_quantum_all_schemes_2026_10.xlsx [${sheet}]`
          });
          qUpdated++;
          continue;
        }
      }
    }
    skipped.push({
      id: fund.id,
      schemeCode: fund.schemeCode,
      schemeName: fund.schemeName,
      amc: 'quantum-mf',
      field: 'benchmark',
      reason: 'Could not resolve source sheet from sync logs'
    });
  }
  console.log(`Quantum: ${qUpdated} / ${qFunds.length} eligible for benchmark enrichment.`);

  // -------------------------------------------------------------
  // 4. SIBLING COMPANION PLANS: FUND MANAGER & EXIT LOAD
  // -------------------------------------------------------------
  console.log('\n--- Evaluating Sibling Companion Plan Metadata ---');
  const seededFunds = await prisma.mutualFund.findMany({
    where: {
      fundManager: { not: null },
      exitLoad: { not: null }
    },
    select: {
      id: true,
      schemeCode: true,
      schemeName: true,
      fundManager: true,
      exitLoad: true,
      benchmark: true,
      amcId: true,
      amc: { select: { code: true } }
    }
  });

  let siblingUpdates = 0;
  for (const seed of seededFunds) {
    const siblings = await prisma.mutualFund.findMany({
      where: {
        amcId: seed.amcId,
        schemeName: seed.schemeName,
        id: { not: seed.id }
      }
    });

    for (const sib of siblings) {
      if (!sib.fundManager) {
        updates.push({
          id: sib.id,
          schemeCode: sib.schemeCode,
          schemeName: sib.schemeName,
          amc: seed.amc.code,
          field: 'fundManager',
          oldVal: sib.fundManager,
          newVal: seed.fundManager,
          source: `Verified Umbrella Family Primary [${seed.schemeCode}]`
        });
      }
      if (!sib.exitLoad) {
        updates.push({
          id: sib.id,
          schemeCode: sib.schemeCode,
          schemeName: sib.schemeName,
          amc: seed.amc.code,
          field: 'exitLoad',
          oldVal: sib.exitLoad,
          newVal: seed.exitLoad,
          source: `Verified Umbrella Family Primary [${seed.schemeCode}]`
        });
      }
      if (!sib.benchmark && seed.benchmark) {
        updates.push({
          id: sib.id,
          schemeCode: sib.schemeCode,
          schemeName: sib.schemeName,
          amc: seed.amc.code,
          field: 'benchmark',
          oldVal: sib.benchmark,
          newVal: seed.benchmark,
          source: `Verified Umbrella Family Primary [${seed.schemeCode}]`
        });
      }
      siblingUpdates++;
    }
  }
  console.log(`Sibling Companion Plans: ${siblingUpdates} companion plans evaluated.`);

  // -------------------------------------------------------------
  // DRY RUN SUMMARY
  // -------------------------------------------------------------
  console.log('\n======================================================================');
  console.log('                       DRY-RUN RESULTS SUMMARY                        ');
  console.log('======================================================================');
  console.log(`Total Proposed Field Updates: ${updates.length}`);
  const byField = {};
  updates.forEach(u => {
    byField[u.field] = (byField[u.field] || 0) + 1;
  });
  console.log('Updates by field:');
  console.table(byField);

  const byAmc = {};
  updates.forEach(u => {
    byAmc[u.amc] = (byAmc[u.amc] || 0) + 1;
  });
  console.log('Updates by AMC:');
  console.table(byAmc);

  console.log(`Total Skipped / Ambiguous Records: ${skipped.length}`);

  // Write dry run results to disk
  const dryRunFile = path.resolve(__dirname, '../data/backups/task25_dry_run_results.json');
  fs.writeFileSync(dryRunFile, JSON.stringify({ updates, skipped }, null, 2));
  console.log(`\nDry run results saved to: ${dryRunFile}`);
}

dryRun().catch(console.error).finally(() => prisma.$disconnect());
