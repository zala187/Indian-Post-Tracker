const fs = require('fs');
const full431 = JSON.parse(fs.readFileSync('scratch/all_431_benchmarks_audit.json', 'utf8'));
const dsp = full431.dsp;

// Map schemes properly to their true sheets in 12_dsp_statutory_debt_2026_10.xlsx
// Remember:
// DSP 10 year Constant Maturity Gilt Fund -> sheet [CONSTANT MATURITY]
// DSP Short Term Fund -> sheet [SHORT]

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

const sheetGroups = {};
for (const s of dsp) {
  const sheet = trueSheetMap[s.name] || 'UNKNOWN';
  if (!sheetGroups[sheet]) {
    sheetGroups[sheet] = {
      sheetName: sheet,
      schemeName: s.name,
      count: 0,
      codes: [],
      records: []
    };
  }
  sheetGroups[sheet].count++;
  sheetGroups[sheet].codes.push(s.code);
  sheetGroups[sheet].records.push(s);
}

console.log('Total worksheet groups mapped:', Object.keys(sheetGroups).length);
let totalRecs = 0;
let idx = 1;
for (const [sheet, grp] of Object.entries(sheetGroups)) {
  console.log(`${idx++}. [${sheet}]: ${grp.count} schemes | Scheme: "${grp.schemeName}" | Codes: ${grp.codes.join(', ')}`);
  totalRecs += grp.count;
}
console.log('Total schemes across all groups:', totalRecs);
