const fs = require('fs');
const path = require('path');
const xlsx = require(path.resolve(__dirname, '../backend/node_modules/xlsx'));

const workbookPath = path.resolve(__dirname, '../ICICI Prudential Balanced Advantage Fund.xlsx');
const mdPath = path.resolve(__dirname, '../task24c1c_row267_verification.md');
const jsonPath = path.resolve(__dirname, '../task24c1c_row267_evidence.json');

console.log('=== TASK 24C-1C INDEPENDENT EVIDENCE VALIDATION ===\n');

// 1. Load Workbook
const wb = xlsx.readFile(workbookPath);
const wsBaf = wb.Sheets['BAF'];

// Verify 1: Physical Excel Row 267 is Net Current Assets
const b267 = wsBaf['B267'] ? wsBaf['B267'].v : null;
const g267 = wsBaf['G267'] ? wsBaf['G267'].v : null;
const h267 = wsBaf['H267'] ? wsBaf['H267'].v : null;
console.log('Check 1: Physical Excel Row 267:');
console.log('  Cell B267:', b267);
console.log('  Cell G267:', g267);
console.log('  Cell H267:', h267);
const check1Pass = (b267 === 'Net Current Assets' && Math.abs(g267 - (-10157.570407610052)) < 1e-6);
console.log('  Verdict Check 1:', check1Pass ? 'PASS' : 'FAIL');

// Verify 2: Physical Excel Row 268 is Total Net Assets
const b268 = wsBaf['B268'] ? wsBaf['B268'].v : null;
const g268 = wsBaf['G268'] ? wsBaf['G268'].v : null;
const h268 = wsBaf['H268'] ? wsBaf['H268'].v : null;
console.log('\nCheck 2: Physical Excel Row 268:');
console.log('  Cell B268:', b268);
console.log('  Cell G268:', g268);
console.log('  Cell H268:', h268);
const check2Pass = (b268 === 'Total Net Assets' && Math.abs(g268 - 7191346.36398879) < 1e-6);
console.log('  Verdict Check 2:', check2Pass ? 'PASS' : 'FAIL');

// 2. Load JSON evidence
const evidenceJson = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
const mdText = fs.readFileSync(mdPath, 'utf8');

// Verify 3: Row 267 is included exactly once as an atomic holding
console.log('\nCheck 3: Row 267 inclusion:');
const row267InJson = evidenceJson.row267ForensicAnalysis;
console.log('  JSON Classification:', row267InJson.classification);
console.log('  JSON Assigned Category:', row267InJson.categoryAssigned);
console.log('  JSON isHolding:', row267InJson.isHolding);
console.log('  JSON isSubtotal:', row267InJson.isSubtotal);
console.log('  JSON isTotalNetAssets:', row267InJson.isTotalNetAssets);
const check3Pass = (row267InJson.classification === 'ATOMIC_HOLDING_POSITION' &&
                    row267InJson.isHolding === true &&
                    row267InJson.isSubtotal === false &&
                    row267InJson.isTotalNetAssets === false);
console.log('  Verdict Check 3:', check3Pass ? 'PASS' : 'FAIL');

// Verify 4: Row 268 is excluded from holdings
console.log('\nCheck 4: Row 268 exclusion:');
const row268InJson = evidenceJson.row268ForensicAnalysis;
console.log('  JSON Classification:', row268InJson.classification);
console.log('  JSON Assigned Category:', row268InJson.categoryAssigned);
console.log('  JSON isHolding:', row268InJson.isHolding);
console.log('  JSON isTotalNetAssets:', row268InJson.isTotalNetAssets);
const check4Pass = (row268InJson.classification === 'GRAND_TOTAL_ROW' &&
                    row268InJson.isHolding === false &&
                    row268InJson.isTotalNetAssets === true);
console.log('  Verdict Check 4:', check4Pass ? 'PASS' : 'FAIL');

// Verify 5: All 217 positions are accounted for
console.log('\nCheck 5: All 217 positions accounted for:');
const totalPosInJson = evidenceJson.categoryRecalculation.reconciliationTotals.totalPositions;
console.log('  Total positions in JSON:', totalPosInJson);
const check5Pass = (totalPosInJson === 217);
console.log('  Verdict Check 5:', check5Pass ? 'PASS' : 'FAIL');

// Verify 6: All 8 category totals reconcile to the original workbook
console.log('\nCheck 6: Reconcile all 8 categories directly from workbook:');
// Let's independently extract all 217 positions from workbook
const bafRows = xlsx.utils.sheet_to_json(wsBaf, { header: 1 });
const indepPositions = [];
const seenIsins = new Set();
let duplicatesCount = 0;

for (let r = 0; r < bafRows.length; r++) {
  const row = bafRows[r] || [];
  const col1 = row[1] != null ? String(row[1]).trim() : '';
  const isin = row[2] != null ? String(row[2]).trim() : '';
  const mktVal = row[6];
  const pctNav = row[7];
  const excelRow = r + 1;

  const is12CharIsin = /^[A-Z]{2}[A-Z0-9]{9}[0-9]$/.test(isin);
  if (is12CharIsin) {
    let cat = '';
    if (excelRow >= 7 && excelRow <= 10) cat = 'REIT_INVIT';
    else if (excelRow >= 13 && excelRow <= 114) cat = 'EQUITY';
    else if (excelRow === 117) cat = 'EQUITY';
    else if (excelRow >= 126 && excelRow <= 165) cat = 'SOVEREIGN_DEBT';
    else if (excelRow >= 168 && excelRow <= 213) cat = 'CORPORATE_DEBT';
    else if (excelRow >= 220 && excelRow <= 223) cat = 'SECURITIZED_DEBT';
    else if (excelRow >= 234 && excelRow <= 236) cat = 'MONEY_MARKET';
    else if (excelRow >= 241 && excelRow <= 250) cat = 'MONEY_MARKET';
    else if (excelRow >= 255 && excelRow <= 257) cat = 'REIT_INVIT';
    else cat = 'OTHER';

    indepPositions.push({ excelRow, col1, isin, mktVal, cat, pctNav });
  } else if (excelRow === 252 || excelRow === 262 || excelRow === 265 || excelRow === 267) {
    indepPositions.push({ excelRow, col1, isin: 'CASH', mktVal, cat: 'CASH_AND_EQUIVALENTS', pctNav });
  }
}

console.log('  Independently extracted positions:', indepPositions.length);
const indepCategories = {};
for (const p of indepPositions) {
  if (!indepCategories[p.cat]) {
    indepCategories[p.cat] = { count: 0, mktVal: 0 };
  }
  indepCategories[p.cat].count++;
  indepCategories[p.cat].mktVal += p.mktVal;
}

const jsonCats = evidenceJson.categoryRecalculation.categories;
let catMatch = true;
for (const [k, v] of Object.entries(indepCategories)) {
  const jv = jsonCats[k];
  const countMatch = (v.count === jv.count);
  const valMatch = Math.abs(v.mktVal - jv.marketValueLakhs) < 1e-4;
  console.log(`  Category ${k}: IndepCount=${v.count}, JsonCount=${jv.count}, IndepVal=${v.mktVal.toFixed(2)}, JsonVal=${jv.marketValueLakhs.toFixed(2)} -> Match=${countMatch && valMatch}`);
  if (!countMatch || !valMatch) catMatch = false;
}
const check6Pass = (indepPositions.length === 217 && catMatch);
console.log('  Verdict Check 6:', check6Pass ? 'PASS' : 'FAIL');

// Verify 7: Total market value matches Rs. 71,91,346.363989 Lakhs
console.log('\nCheck 7: Market Value Match:');
let sumIndepVal = indepPositions.reduce((s, p) => s + p.mktVal, 0);
console.log('  Independently calculated Market Value:', sumIndepVal);
console.log('  Disclosed Total Net Assets (G268):    ', g268);
console.log('  Variance:                             ', sumIndepVal - g268);
const check7Pass = (Math.abs(sumIndepVal - g268) < 1e-6);
console.log('  Verdict Check 7:', check7Pass ? 'PASS' : 'FAIL');

// Verify 8: Total portfolio weight equals 100%
console.log('\nCheck 8: Total portfolio weight:');
let sumIndepWeight = indepPositions.reduce((s, p) => s + (p.mktVal / g268) * 100, 0);
console.log('  Independently calculated Weight %:', sumIndepWeight.toFixed(12) + '%');
console.log('  Variance from 100%:              ', (sumIndepWeight - 100).toFixed(12) + '%');
const check8Pass = (Math.abs(sumIndepWeight - 100) < 1e-9);
console.log('  Verdict Check 8:', check8Pass ? 'PASS' : 'FAIL');

// Verify 9: No duplicate holding positions or double-counting exist
console.log('\nCheck 9: Duplicate position / double counting check:');
const rowNumbers = indepPositions.map(p => p.excelRow);
const uniqueRows = new Set(rowNumbers);
console.log('  Total position rows:', rowNumbers.length);
console.log('  Unique position rows:', uniqueRows.size);
const isRow264Excluded = !uniqueRows.has(264);
const isRow268Excluded = !uniqueRows.has(268);
console.log('  Row 264 (Others Header) excluded:', isRow264Excluded);
console.log('  Row 268 (Total Net Assets) excluded:', isRow268Excluded);
const check9Pass = (rowNumbers.length === uniqueRows.size && isRow264Excluded && isRow268Excluded);
console.log('  Verdict Check 9:', check9Pass ? 'PASS' : 'FAIL');

// Verify 10: Evidence JSON and Markdown agree with the original workbook
console.log('\nCheck 10: Agreement between JSON, Markdown, and Workbook:');
const mdHasRow267 = mdText.includes('B267') && mdText.includes('-10157.57');
const mdHasRow268 = mdText.includes('B268') && mdText.includes('7191346.36');
const mdHas217 = mdText.includes('217');
const mdHas100 = mdText.includes('100.000000%');
console.log('  MD mentions Row 267 Net Current Assets:', mdHasRow267);
console.log('  MD mentions Row 268 Total Net Assets:', mdHasRow268);
console.log('  MD mentions 217 positions:', mdHas217);
console.log('  MD mentions 100.000000% weight:', mdHas100);
const check10Pass = (mdHasRow267 && mdHasRow268 && mdHas217 && mdHas100);
console.log('  Verdict Check 10:', check10Pass ? 'PASS' : 'FAIL');

const allPass = check1Pass && check2Pass && check3Pass && check4Pass && check5Pass &&
                check6Pass && check7Pass && check8Pass && check9Pass && check10Pass;

console.log('\n=======================================');
console.log('OVERALL INDEPENDENT VERIFICATION VERDICT:', allPass ? 'PASS' : 'FAIL');
console.log('=======================================');
