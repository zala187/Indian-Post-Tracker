const { PrismaClient } = require('../backend/node_modules/@prisma/client');
const xlsx = require('../backend/node_modules/xlsx');
const path = require('path');
const fs = require('fs');

const prisma = new PrismaClient();
const disclosuresDir = path.resolve('backend/data/verified-disclosures');

async function dryRunEnrichment() {
  console.log('=== DRY-RUN ENRICHMENT SIMULATION ===\n');

  // 1. TATA Benchmarks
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
  console.log(`Loaded ${tataBenchMap.size} Tata benchmarks from statutory sheet.`);

  const tataFunds = await prisma.mutualFund.findMany({
    where: { amc: { code: 'tata-mf' }, portfolioStatus: 'PORTFOLIO_VERIFIED' }
  });
  let tataMatches = 0;
  for (const f of tataFunds) {
    const cleanName = f.schemeName.toLowerCase()
      .replace(/\s*-\s*direct.*$/i, '')
      .replace(/\s*-\s*regular.*$/i, '')
      .replace(/\s*-\s*growth.*$/i, '')
      .replace(/\s*-\s*idcw.*$/i, '')
      .trim();
    if (tataBenchMap.has(cleanName) || tataBenchMap.has(f.schemeName.toLowerCase())) {
      tataMatches++;
    }
  }
  console.log(`Tata verified funds matchable for benchmark: ${tataMatches} / ${tataFunds.length}`);

  // 2. DSP Benchmarks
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
  console.log(`Loaded ${dspBenchMap.size} DSP benchmarks across sheets.`);

  const dspLogs = await prisma.batchSyncLog.findMany({
    where: {
      mutualFund: { amc: { code: 'dsp-mf' }, portfolioStatus: 'PORTFOLIO_VERIFIED' },
      status: 'SUCCESS'
    },
    include: { mutualFund: true }
  });
  let dspMatches = 0;
  for (const log of dspLogs) {
    const sheetMatch = log.source.match(/\[([A-Z0-9\s_-]+)\]/);
    if (sheetMatch && dspBenchMap.has(sheetMatch[1].trim().toUpperCase())) {
      dspMatches++;
    }
  }
  console.log(`DSP verified funds matchable for benchmark via sync source sheet: ${dspMatches} / ${tataFunds.length > 0 ? 161 : 0}`);

  // 3. QUANTUM Benchmarks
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
  console.log(`Loaded ${qBenchMap.size} Quantum benchmarks across sheets.`);

  const qLogs = await prisma.batchSyncLog.findMany({
    where: {
      mutualFund: { amc: { code: 'quantum-mf' }, portfolioStatus: 'PORTFOLIO_VERIFIED' },
      status: 'SUCCESS'
    },
    include: { mutualFund: true }
  });
  let qMatches = 0;
  for (const log of qLogs) {
    const sheetMatch = log.source.match(/\[([A-Z0-9\s_-]+)\]/);
    if (sheetMatch && qBenchMap.has(sheetMatch[1].trim().toUpperCase())) {
      qMatches++;
    }
  }
  console.log(`Quantum verified funds matchable for benchmark: ${qMatches} / 44`);

  // 4. Sibling Family propagation for fund manager and exit load
  const seededFunds = await prisma.mutualFund.findMany({
    where: {
      fundManager: { not: null },
      exitLoad: { not: null }
    }
  });
  console.log(`\nBase seeded funds with manager & exit load: ${seededFunds.length}`);
  let siblingCount = 0;
  for (const seed of seededFunds) {
    const siblings = await prisma.mutualFund.findMany({
      where: {
        amcId: seed.amcId,
        schemeName: seed.schemeName,
        id: { not: seed.id }
      }
    });
    siblingCount += siblings.length;
  }
  console.log(`Sibling companion plans eligible for manager & exit load propagation: ${siblingCount}`);
}

dryRunEnrichment().catch(console.error).finally(() => prisma.$disconnect());
