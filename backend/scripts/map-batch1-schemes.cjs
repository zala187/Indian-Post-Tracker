const fs = require('fs');
const path = require('path');
const xlsx = require('xlsx');

const json500 = require('../data/backups/task24_proposed_first_500.json');
const dir = path.resolve(__dirname, '../data/verified-disclosures');

const workbooks = {
  'sbi-mf': {
    file: '6_sbi_all_schemes_2024_09.xlsx',
    wb: xlsx.readFile(path.join(dir, '6_sbi_all_schemes_2024_09.xlsx')),
    parseIndex: (wb) => {
      const ws = wb.Sheets['Index'];
      const rows = xlsx.utils.sheet_to_json(ws, { header: 1 });
      const map = [];
      for (const r of rows) {
        if (r && r.length >= 3 && r[1] && r[2] && r[0] !== 'Scheme Code') {
          map.push({ sheet: String(r[1]).trim(), name: String(r[2]).trim() });
        }
      }
      return map;
    }
  },
  'tata-mf': {
    file: '71_tata_all_schemes_2024_09.xlsx',
    wb: xlsx.readFile(path.join(dir, '71_tata_all_schemes_2024_09.xlsx')),
    parseIndex: (wb) => {
      const ws = wb.Sheets['Index'];
      const rows = xlsx.utils.sheet_to_json(ws, { header: 1 });
      const map = [];
      for (const r of rows) {
        if (r && r.length >= 3 && r[1] && r[2] && r[1] !== 'SCHEME CODE') {
          map.push({ sheet: String(r[1]).trim(), name: String(r[2]).trim() });
        }
      }
      return map;
    }
  },
  'nippon-mf': {
    file: 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls',
    wb: xlsx.readFile(path.join(dir, 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls')),
    parseIndex: (wb) => {
      const ws = wb.Sheets['Index'] || wb.Sheets['INDEX'];
      const rows = xlsx.utils.sheet_to_json(ws, { header: 1 });
      const map = [];
      for (const r of rows) {
        if (r && r.length >= 2 && r[0] && r[1] && r[0] !== 'INDEX') {
          map.push({ sheet: String(r[0]).trim(), name: String(r[1]).trim() });
        }
      }
      return map;
    }
  },
  'baroda-bnp-paribas-mf': {
    file: '69_baroda_bnpparibas_2024_09.xls',
    wb: xlsx.readFile(path.join(dir, '69_baroda_bnpparibas_2024_09.xls')),
    parseIndex: (wb) => {
      const ws = wb.Sheets['Index'];
      const rows = xlsx.utils.sheet_to_json(ws, { header: 1 });
      const map = [];
      for (const r of rows) {
        if (r && r.length >= 3 && r[1] && r[2] && typeof r[0] === 'number') {
          map.push({ sheet: String(r[1]).trim(), name: String(r[2]).trim() });
        }
      }
      return map;
    }
  }
};

const candidateSchemes = json500.schemes.filter(s => 
  ['sbi-mf', 'tata-mf', 'nippon-mf', 'baroda-bnp-paribas-mf'].includes(s.amcCode)
);

console.log(`Analyzing all ${candidateSchemes.length} candidate schemes across 4 AMCs...\n`);

const results = [];

for (const s of candidateSchemes) {
  const amcInfo = workbooks[s.amcCode];
  const indexMappings = amcInfo.parseIndex(amcInfo.wb);

  // Attempt fuzzy match scheme name against index mappings
  let matchedSheet = null;
  let matchedOfficialName = null;

  // Clean scheme name for matching
  const cleanName = s.schemeName
    .toLowerCase()
    .replace(/mutual fund/gi, '')
    .replace(/fund/gi, '')
    .replace(/direct/gi, '')
    .replace(/regular/gi, '')
    .replace(/growth/gi, '')
    .replace(/idcw/gi, '')
    .replace(/dividend/gi, '')
    .replace(/payout/gi, '')
    .replace(/reinvestment/gi, '')
    .replace(/plan/gi, '')
    .replace(/option/gi, '')
    .replace(/[^a-z0-9]/g, ' ')
    .trim();

  const searchWords = cleanName.split(/\s+/).filter(w => w.length > 2);

  let bestScore = 0;
  for (const m of indexMappings) {
    const targetClean = m.name.toLowerCase().replace(/[^a-z0-9]/g, ' ');
    let matches = 0;
    for (const w of searchWords) {
      if (targetClean.includes(w)) matches++;
    }
    const score = matches / Math.max(searchWords.length, 1);
    if (score > bestScore && score >= 0.5) {
      bestScore = score;
      matchedSheet = m.sheet;
      matchedOfficialName = m.name;
    }
  }

  // Check if sheet actually exists in workbook
  const sheetExists = matchedSheet ? !!amcInfo.wb.Sheets[matchedSheet] : false;
  let holdingCount = null;
  let parseIssue = null;

  if (sheetExists) {
    const ws = amcInfo.wb.Sheets[matchedSheet];
    const rows = xlsx.utils.sheet_to_json(ws, { header: 1 });
    // Count ISIN rows
    let isinRows = 0;
    for (const r of rows) {
      if (r && r.some(c => typeof c === 'string' && /^(IN[A-Z0-9]{10})$/.test(c.trim()))) {
        isinRows++;
      }
    }
    holdingCount = isinRows;
  } else if (!matchedSheet) {
    parseIssue = 'No matching sheet found in workbook Index';
  } else {
    parseIssue = `Mapped sheet "${matchedSheet}" not found in workbook tabs`;
  }

  results.push({
    schemeCode: s.schemeCode,
    schemeName: s.schemeName,
    planType: s.planType,
    optionType: s.optionType,
    amcCode: s.amcCode,
    amcName: s.amc,
    statusInDb: s.portfolioStatus,
    workbookFile: amcInfo.file,
    reportingDate: '2026-09-30',
    matchedSheet: matchedSheet || 'UNRESOLVED',
    officialNameInIndex: matchedOfficialName || 'N/A',
    sheetExists,
    expectedHoldingCount: holdingCount,
    sourceAvailability: sheetExists ? 'AVAILABLE_AND_VERIFIED' : 'UNRESOLVED_SHEET',
    parseIssue: parseIssue || 'None'
  });
}

// Print Summary
const matchedCount = results.filter(r => r.sheetExists).length;
const unverifiedCandidates = results.filter(r => r.statusInDb !== 'PORTFOLIO_VERIFIED');
const unverifiedMatched = unverifiedCandidates.filter(r => r.sheetExists).length;

console.log('================================================================================');
console.log(`TOTAL SCHEMES ANALYZED: ${results.length}`);
console.log(`  - Already Verified in DB: ${results.filter(r => r.statusInDb === 'PORTFOLIO_VERIFIED').length}`);
console.log(`  - Unverified Candidates:  ${unverifiedCandidates.length}`);
console.log(`  - Successfully Mapped to Workbook Sheet: ${matchedCount} / ${results.length}`);
console.log(`  - Unverified Candidates Mapped to Sheet: ${unverifiedMatched} / ${unverifiedCandidates.length}`);
console.log(`  - Unresolved Mappings: ${results.filter(r => !r.sheetExists).length}`);
console.log('================================================================================\n');

// Sample Unresolved
const unresolved = results.filter(r => !r.sheetExists);
if (unresolved.length > 0) {
  console.log(`Sample Unresolved Schemes (${unresolved.length} total):`);
  unresolved.slice(0, 10).forEach(u => {
    console.log(`  AMFI: ${u.schemeCode} | AMC: ${u.amcCode} | Name: ${u.schemeName} | Issue: ${u.parseIssue}`);
  });
}

// Save detailed results to JSON
const outPath = path.resolve(__dirname, '../data/backups/task24a_batch1_forensic_mapping.json');
fs.writeFileSync(outPath, JSON.stringify(results, null, 2));
console.log(`\nDetailed Batch 1 forensic mapping saved to:\n  ${outPath}`);
