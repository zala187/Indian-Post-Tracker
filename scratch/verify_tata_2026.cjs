const fs = require('fs');
const path = require('path');
const xlsx = require('../backend/node_modules/xlsx');

// Load 217 Tata records from all_431_benchmarks_audit.json
const full431 = JSON.parse(fs.readFileSync('scratch/all_431_benchmarks_audit.json', 'utf8'));
const tataRecords = full431.tata;
console.log('Total Tata records in Task 25:', tataRecords.length);

// Load 2026 workbook
const wb2026Path = path.resolve('backend/data/evidence-closure-task25g/tata_all_schemes_2026_10.xlsx');
const wb2026 = xlsx.readFile(wb2026Path);
const ws2026 = wb2026.Sheets['Tata Scheme Risk-o-Meter'];
const rows2026 = xlsx.utils.sheet_to_json(ws2026, { header: 1 });

console.log('2026 Header:', rows2026[0]);
console.log('2026 Columns:', rows2026[2]);

// Build map of scheme name -> benchmark in 2026
const schemes2026 = [];
for (let r = 3; r < rows2026.length; r++) {
  const row = rows2026[r];
  if (!row || !row[1]) continue;
  schemes2026.push({
    rowNum: r + 1,
    serial: row[0],
    schemeName: String(row[1]).trim(),
    risk: row[2],
    benchmark: row[3] ? String(row[3]).trim() : '',
    benchmarkRisk: row[4]
  });
}
console.log('Total schemes in Tata 2026 Risk-o-Meter:', schemes2026.length);

// Match 217 records
let currentVerified = 0;
let historicalOnly = 0;
let mismatch = 0;
let unavailable = 0;

const matchDetails = [];

for (const tr of tataRecords) {
  const nameNorm = tr.name.toLowerCase().replace(/[^a-z0-9]/g, ' ').replace(/\s+/g, ' ').trim();
  
  // Find matching scheme in 2026
  let matched = null;
  for (const s of schemes2026) {
    const sNorm = s.schemeName.toLowerCase().replace(/[^a-z0-9]/g, ' ').replace(/\s+/g, ' ').trim();
    if (nameNorm === sNorm || nameNorm.includes(sNorm) || sNorm.includes(nameNorm)) {
      matched = s;
      break;
    }
  }

  // Also try specific fuzzy/partial matches
  if (!matched) {
    // try matching first 3 words
    const words = nameNorm.split(' ').slice(0, 3).join(' ');
    for (const s of schemes2026) {
      const sNorm = s.schemeName.toLowerCase().replace(/[^a-z0-9]/g, ' ').replace(/\s+/g, ' ').trim();
      if (sNorm.includes(words)) {
        matched = s;
        break;
      }
    }
  }

  if (matched) {
    const dbBm = (tr.dbBenchmark || '').trim().toLowerCase();
    const currBm = (matched.benchmark || '').trim().toLowerCase();
    
    // Normalize benchmark names for comparison (TRI, Index, etc.)
    const normDb = dbBm.replace(/ tri$/i, '').replace(/ index$/i, '').trim();
    const normCurr = currBm.replace(/ tri$/i, '').replace(/ index$/i, '').trim();

    if (normDb === normCurr || dbBm === currBm) {
      currentVerified++;
      matchDetails.push({
        code: tr.code,
        name: tr.name,
        status: 'CURRENT_OFFICIAL_VERIFIED',
        dbBenchmark: tr.dbBenchmark,
        currBenchmark: matched.benchmark,
        sheet: 'Tata Scheme Risk-o-Meter',
        row: matched.rowNum,
        col: 'D',
        cell: `D${matched.rowNum}`
      });
    } else {
      mismatch++;
      matchDetails.push({
        code: tr.code,
        name: tr.name,
        status: 'MISMATCH',
        dbBenchmark: tr.dbBenchmark,
        currBenchmark: matched.benchmark,
        sheet: 'Tata Scheme Risk-o-Meter',
        row: matched.rowNum,
        col: 'D',
        cell: `D${matched.rowNum}`
      });
    }
  } else {
    unavailable++;
    matchDetails.push({
      code: tr.code,
      name: tr.name,
      status: 'HISTORICAL_ONLY',
      dbBenchmark: tr.dbBenchmark,
      currBenchmark: null,
      sheet: 'Tata Scheme Risk o Meter (2024)',
      row: null,
      col: null,
      cell: null
    });
  }
}

console.log('\n--- TATA VERIFICATION SUMMARY ---');
console.log('Total Tata Schemes in Task 25:', tataRecords.length);
console.log('CURRENT_OFFICIAL_VERIFIED:', currentVerified);
console.log('MISMATCH:', mismatch);
console.log('HISTORICAL_ONLY / UNAVAILABLE:', unavailable);

if (unavailable > 0) {
  console.log('\nSample Unmatched / Historical only:');
  console.log(matchDetails.filter(m => m.status === 'HISTORICAL_ONLY').slice(0, 10));
}
if (mismatch > 0) {
  console.log('\nSample Mismatches:');
  console.log(matchDetails.filter(m => m.status === 'MISMATCH').slice(0, 10));
}
