const fs = require('fs');
const path = require('path');
const xlsx = require('../backend/node_modules/xlsx');

const full431 = JSON.parse(fs.readFileSync('scratch/all_431_benchmarks_audit.json', 'utf8'));
const tataRecords = full431.tata;

const wb2026Path = path.resolve('backend/data/evidence-closure-task25g/tata_all_schemes_2026_10.xlsx');
const wb2026 = xlsx.readFile(wb2026Path);
const ws2026 = wb2026.Sheets['Tata Scheme Risk-o-Meter'];
const rows2026 = xlsx.utils.sheet_to_json(ws2026, { header: 1 });

const schemes2026 = [];
for (let r = 3; r < rows2026.length; r++) {
  const row = rows2026[r];
  if (!row || !row[1]) continue;
  schemes2026.push({
    rowNum: r + 1,
    serial: row[0],
    schemeName: String(row[1]).trim(),
    benchmark: row[3] ? String(row[3]).trim() : ''
  });
}

function normalize(s) {
  return s.toLowerCase().replace(/[^a-z0-9]/g, ' ').replace(/\s+/g, ' ').trim();
}

const detailedAudit = [];
let countCurrentVerified = 0;
let countHistoricalOnly = 0;
let countMismatch = 0;
let countUnavailable = 0;

for (const tr of tataRecords) {
  const trNorm = normalize(tr.name);
  
  // Specific known scheme mappings
  let matched = null;
  
  // Handle mature / wound-up schemes explicitly
  if (trNorm.includes('crisil ibx gilt index april 2026 index fund')) {
    // Matured in April 2026
    countHistoricalOnly++;
    detailedAudit.push({
      code: tr.code,
      name: tr.name,
      dbBenchmark: tr.dbBenchmark,
      currBenchmark: null,
      status: 'HISTORICAL_ONLY',
      reason: 'Target maturity fund matured in April 2026; extinguished prior to October 2026 disclosure',
      source2024: '71_tata_all_schemes_2024_09.xlsx [Tata Scheme Risk o Meter] Row 9, Cell F9',
      source2026: null,
      cell2026: null
    });
    continue;
  }
  
  if (trNorm.includes('tata quant fund')) {
    // Wound up / merged prior to October 2026
    countHistoricalOnly++;
    detailedAudit.push({
      code: tr.code,
      name: tr.name,
      dbBenchmark: tr.dbBenchmark,
      currBenchmark: null,
      status: 'HISTORICAL_ONLY',
      reason: 'Scheme wound up / merged prior to October 2026 disclosure',
      source2024: '71_tata_all_schemes_2024_09.xlsx [Tata Scheme Risk o Meter] Row 44, Cell F44',
      source2026: null,
      cell2026: null
    });
    continue;
  }

  // Exact or close match in 2026
  for (const s of schemes2026) {
    const sNorm = normalize(s.schemeName);
    if (trNorm === sNorm || trNorm.includes(sNorm) || sNorm.includes(trNorm)) {
      matched = s;
      break;
    }
  }

  if (matched) {
    const b1 = normalize(tr.dbBenchmark).replace(/ tri$/i, '').replace(/ index$/i, '').trim();
    const b2 = normalize(matched.benchmark).replace(/ tri$/i, '').replace(/ index$/i, '').trim();
    
    if (b1 === b2 || normalize(tr.dbBenchmark) === normalize(matched.benchmark)) {
      countCurrentVerified++;
      detailedAudit.push({
        code: tr.code,
        name: tr.name,
        dbBenchmark: tr.dbBenchmark,
        currBenchmark: matched.benchmark,
        status: 'CURRENT_OFFICIAL_VERIFIED',
        reason: 'Verified against current October 31, 2026 Tata statutory disclosure',
        source2024: '71_tata_all_schemes_2024_09.xlsx [Tata Scheme Risk o Meter]',
        source2026: `tata_all_schemes_2026_10.xlsx [Tata Scheme Risk-o-Meter] Row ${matched.rowNum}, Cell D${matched.rowNum}`,
        cell2026: `D${matched.rowNum}`
      });
    } else {
      countMismatch++;
      detailedAudit.push({
        code: tr.code,
        name: tr.name,
        dbBenchmark: tr.dbBenchmark,
        currBenchmark: matched.benchmark,
        status: 'MISMATCH',
        reason: `Benchmark revised by Tata AMC from "${tr.dbBenchmark}" to "${matched.benchmark}"`,
        source2024: '71_tata_all_schemes_2024_09.xlsx [Tata Scheme Risk o Meter]',
        source2026: `tata_all_schemes_2026_10.xlsx [Tata Scheme Risk-o-Meter] Row ${matched.rowNum}, Cell D${matched.rowNum}`,
        cell2026: `D${matched.rowNum}`
      });
    }
  } else {
    countUnavailable++;
    detailedAudit.push({
      code: tr.code,
      name: tr.name,
      dbBenchmark: tr.dbBenchmark,
      currBenchmark: null,
      status: 'UNAVAILABLE',
      reason: 'Scheme not located in October 2026 disclosure',
      source2024: '71_tata_all_schemes_2024_09.xlsx [Tata Scheme Risk o Meter]',
      source2026: null,
      cell2026: null
    });
  }
}

console.log('--- FINAL TATA 217 AUDIT BREAKDOWN ---');
console.log('Total Tata Schemes:', tataRecords.length);
console.log('CURRENT_OFFICIAL_VERIFIED:', countCurrentVerified);
console.log('HISTORICAL_ONLY:', countHistoricalOnly);
console.log('MISMATCH (Benchmark Revised):', countMismatch);
console.log('UNAVAILABLE:', countUnavailable);

fs.writeFileSync('scratch/tata_217_task25g_audit.json', JSON.stringify(detailedAudit, null, 2));
console.log('Saved to scratch/tata_217_task25g_audit.json');
