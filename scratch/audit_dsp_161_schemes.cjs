const fs = require('fs');
const path = require('path');
const xlsx = require('../backend/node_modules/xlsx');

const full431 = JSON.parse(fs.readFileSync('scratch/all_431_benchmarks_audit.json', 'utf8'));
const dspRecords = full431.dsp;

const wbPath = path.resolve('backend/data/verified-disclosures/12_dsp_statutory_debt_2026_10.xlsx');
const wb = xlsx.readFile(wbPath);

const sheetBenchmarkMap = {};
for (const name of wb.SheetNames) {
  const ws = wb.Sheets[name];
  const b1 = ws['B1'] ? ws['B1'].v : '';
  const range = xlsx.utils.decode_range(ws['!ref'] || 'A1:Z500');
  let bm = null;
  let cellRefFound = null;
  let rowFound = null;
  for (let r = range.s.r; r <= range.e.r; r++) {
    for (let c = range.s.c; c <= range.e.c; c++) {
      const cellRef = xlsx.utils.encode_cell({ r, c });
      const cell = ws[cellRef];
      if (cell && cell.v && typeof cell.v === 'string' && cell.v.toLowerCase().includes('benchmark riskometer')) {
        bm = cell.v.replace(/^Benchmark Riskometer:\s*/i, '').trim();
        cellRefFound = cellRef;
        rowFound = r + 1;
        break;
      }
    }
    if (bm) break;
  }
  sheetBenchmarkMap[name] = { title: b1, benchmark: bm, cell: cellRefFound, row: rowFound };
}

let matchedCount = 0;
let exactMatches = 0;
let mismatches = [];

for (const r of dspRecords) {
  const match = r.sourceDoc.match(/\[(.*?)\]/);
  const sheetName = match ? match[1] : null;
  const sheetInfo = sheetBenchmarkMap[sheetName];
  if (sheetInfo) {
    matchedCount++;
    const b1 = (r.dbBenchmark || '').trim().toLowerCase();
    const b2 = (sheetInfo.benchmark || '').trim().toLowerCase();
    if (b1 === b2) {
      exactMatches++;
    } else {
      mismatches.push({
        code: r.code,
        name: r.name,
        sheet: sheetName,
        dbBenchmark: r.dbBenchmark,
        sheetBenchmark: sheetInfo.benchmark,
        trueCell: sheetInfo.cell,
        trueRow: sheetInfo.row
      });
    }
  }
}

console.log('Total DSP records:', dspRecords.length);
console.log('Matched to sheets in 12_dsp_statutory_debt_2026_10.xlsx:', matchedCount);
console.log('Exact Benchmark matches with sheet benchmark:', exactMatches);
console.log('Discrepancies / Mismatches count:', mismatches.length);
if (mismatches.length > 0) {
  console.log('Sample mismatches:', mismatches.slice(0, 10));
}
