const fs = require('fs');
const path = require('path');
const xlsx = require('../backend/node_modules/xlsx');

const full431 = JSON.parse(fs.readFileSync('scratch/all_431_benchmarks_audit.json', 'utf8'));
const dsp = full431.dsp;

const wb = xlsx.readFile(path.resolve('backend/data/verified-disclosures/12_dsp_statutory_debt_2026_10.xlsx'));

// Map each sheet to its benchmark cell and exact text
const sheetData = {};
for (const name of wb.SheetNames) {
  const ws = wb.Sheets[name];
  const range = xlsx.utils.decode_range(ws['!ref'] || 'A1:Z500');
  let bmCell = null;
  let bmText = null;
  let bmValue = null;
  for (let r = range.s.r; r <= range.e.r; r++) {
    for (let c = range.s.c; c <= range.e.c; c++) {
      const ref = xlsx.utils.encode_cell({ r, c });
      const cell = ws[ref];
      if (cell && cell.v && typeof cell.v === 'string' && cell.v.toLowerCase().includes('benchmark riskometer')) {
        bmCell = ref;
        bmText = cell.v;
        bmValue = cell.v.replace(/^Benchmark Riskometer:\s*/i, '').trim();
        break;
      }
    }
    if (bmCell) break;
  }
  sheetData[name] = { bmCell, bmText, bmValue };
}

console.log('Sheet benchmark cells:');
for (const [s, data] of Object.entries(sheetData)) {
  console.log(`[${s}] -> Cell ${data.bmCell}: "${data.bmValue}"`);
}

// True sheet mapping for all 161 schemes
const trueSheetMap = {
  'DSP 10 year Constant Maturity Gilt Fund': 'CONSTANT MATURITY',
  'DSP Short Term Fund': 'SHORT',
  'DSP Gilt Fund': 'GILT',
  'DSP Ultra Short Term Fund': 'ULTRA',
  'DSP Corporate Bond Fund': 'CORP BOND',
  'DSP Overnight Fund': 'OVERNIGHT',
  'DSP Conservative Hybrid Fund': 'CONSERVATIVE HYBRID',
  'DSP Banking and PSU Debt Fund': 'BANKING PSU',
  'DSP Floating Interest Rates Fund': 'FRF',
  'DSP Medium Term Fund': 'MEDIUM TERM',
  'DSP Financial Services Sectoral Debt Fund': 'FINSERV SECT DEBT',
  'DSP Ultra Short to Short Term Fund': 'USTST',
  'DSP Income Plus Arbitrage Omni FoF': 'IPAF',
  'DSP Nifty SDL Plus G-Sec Jun 2028 30:70 Index Fund': 'SDLGSEC2028',
  'DSP FMP Series - 267 - 1172 Days': 'FMP SR 267 1172D',
  'DSP Liquid Fund': 'LIQUID',
  'DSP Money Market Fund': 'MONEYMARKET',
  'DSP Credit Risk Fund': 'CREDIT RISK',
  'DSP NIFTY 10 YR BENCHMARK G-SEC ETF': '10YR GSEC ETF',
  'DSP Dynamic Term Fund': 'DYNAMICTERM',
  'DSP US Specific Debt Passive FoF': 'US DEBT FOF',
  'DSP CRISIL-IBX 50:50 Gilt Plus SDL - April 2033 Index Fund': 'SDLGSEC2033',
  'DSP Nifty SDL Plus G-Sec Sep 2027 50:50 Index Fund': 'SDLGSEC2027',
  'DSP BSE Liquid Rate ETF': 'BSE LIQUID ETF',
  'DSP NIFTY 1D Rate Liquid ETF': 'LIQUIDETF',
  'DSP FMP Series - 270 - 1172 Days': 'FMP SR 270 1172D'
};

const rows = [];
let exactMatchCount = 0;
let discrepancyCount = 0;

for (let i = 0; i < dsp.length; i++) {
  const item = dsp[i];
  const trueSheet = trueSheetMap[item.name] || 'UNKNOWN';
  const sInfo = sheetData[trueSheet] || { bmCell: 'UNKNOWN', bmText: 'UNKNOWN', bmValue: 'UNKNOWN' };
  
  // Note: in DB, DSP 10 year Constant Maturity had 'CRISIL Dynamic Gilt Index' and Short Term had 'CRISIL Ultra Short Duration Debt A-I Index'
  const isMatch = (item.dbBenchmark || '').trim().toLowerCase() === (sInfo.bmValue || '').trim().toLowerCase();
  if (isMatch) exactMatchCount++;
  else discrepancyCount++;

  rows.push({
    index: i + 1,
    code: item.code,
    name: item.name,
    sheet: trueSheet,
    cell: sInfo.bmCell,
    cellText: sInfo.bmText,
    workbookBenchmark: sInfo.bmValue,
    dbBenchmark: item.dbBenchmark,
    status: isMatch ? 'VERIFIED_EXACT_MATCH' : 'DISCREPANCY_IN_DB'
  });
}

console.log(`\nProcessed ${rows.length} schemes.`);
console.log(`Exact Matches with Sheet Benchmark: ${exactMatchCount}`);
console.log(`Discrepancies where DB had parent/sibling benchmark: ${discrepancyCount}`);

fs.writeFileSync('scratch/dsp_161_full_reconciled_table.json', JSON.stringify(rows, null, 2));
