const fs = require('fs');
const path = require('path');
const xlsx = require('xlsx');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient({
  datasources: {
    db: { url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker_v2?schema=public' }
  }
});

const dir = path.resolve(__dirname, '../data/verified-disclosures');

// Load workbooks
const workbooks = {
  '6_sbi_all_schemes_2024_09.xlsx': xlsx.readFile(path.join(dir, '6_sbi_all_schemes_2024_09.xlsx')),
  '71_tata_all_schemes_2024_09.xlsx': xlsx.readFile(path.join(dir, '71_tata_all_schemes_2024_09.xlsx')),
  'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls': xlsx.readFile(path.join(dir, 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls')),
  '69_baroda_bnpparibas_2024_09.xls': xlsx.readFile(path.join(dir, '69_baroda_bnpparibas_2024_09.xls')),
};

// Hardened Explicit Mapping for the 99 candidates in First 500
// Keyed by schemeCode
const explicitMap99 = {
  // Baroda BNP Paribas (25 schemes)
  // Dividend Yield (T0ME38)
  '152810': { sheet: 'T0ME38', file: '69_baroda_bnpparibas_2024_09.xls', expectedHeader: 'Dividend Yield' },
  '152808': { sheet: 'T0ME38', file: '69_baroda_bnpparibas_2024_09.xls', expectedHeader: 'Dividend Yield' },
  '152807': { sheet: 'T0ME38', file: '69_baroda_bnpparibas_2024_09.xls', expectedHeader: 'Dividend Yield' },
  '152809': { sheet: 'T0ME38', file: '69_baroda_bnpparibas_2024_09.xls', expectedHeader: 'Dividend Yield' },
  // ELSS Tax Saver (T0ME05)
  '150158': { sheet: 'T0ME05', file: '69_baroda_bnpparibas_2024_09.xls', expectedHeader: 'ELSS Tax Saver' },
  '150157': { sheet: 'T0ME05', file: '69_baroda_bnpparibas_2024_09.xls', expectedHeader: 'ELSS Tax Saver' },
  '150156': { sheet: 'T0ME05', file: '69_baroda_bnpparibas_2024_09.xls', expectedHeader: 'ELSS Tax Saver' },
  // Flexi Cap (T0ME25)
  '150388': { sheet: 'T0ME25', file: '69_baroda_bnpparibas_2024_09.xls', expectedHeader: 'Flexi Cap' },
  '150386': { sheet: 'T0ME25', file: '69_baroda_bnpparibas_2024_09.xls', expectedHeader: 'Flexi Cap' },
  '150385': { sheet: 'T0ME25', file: '69_baroda_bnpparibas_2024_09.xls', expectedHeader: 'Flexi Cap' },
  // Focused (T0ME20)
  '150265': { sheet: 'T0ME20', file: '69_baroda_bnpparibas_2024_09.xls', expectedHeader: 'Focused' },
  '150262': { sheet: 'T0ME20', file: '69_baroda_bnpparibas_2024_09.xls', expectedHeader: 'Focused' },
  '150263': { sheet: 'T0ME20', file: '69_baroda_bnpparibas_2024_09.xls', expectedHeader: 'Focused' },
  // Large & Mid Cap (YR54)
  '148474': { sheet: 'YR54', file: '69_baroda_bnpparibas_2024_09.xls', expectedHeader: 'Large & Mid Cap' },
  '148472': { sheet: 'YR54', file: '69_baroda_bnpparibas_2024_09.xls', expectedHeader: 'Large & Mid Cap' },
  '148471': { sheet: 'YR54', file: '69_baroda_bnpparibas_2024_09.xls', expectedHeader: 'Large & Mid Cap' },
  '148475': { sheet: 'YR54', file: '69_baroda_bnpparibas_2024_09.xls', expectedHeader: 'Large & Mid Cap' },
  // Large Cap (T0ME04)
  '150188': { sheet: 'T0ME04', file: '69_baroda_bnpparibas_2024_09.xls', expectedHeader: 'Large Cap' },
  '150185': { sheet: 'T0ME04', file: '69_baroda_bnpparibas_2024_09.xls', expectedHeader: 'Large Cap' },
  '150186': { sheet: 'T0ME04', file: '69_baroda_bnpparibas_2024_09.xls', expectedHeader: 'Large Cap' },
  // Mid Cap (T0ME02)
  '150209': { sheet: 'T0ME02', file: '69_baroda_bnpparibas_2024_09.xls', expectedHeader: 'Mid Cap' },
  '150210': { sheet: 'T0ME02', file: '69_baroda_bnpparibas_2024_09.xls', expectedHeader: 'Mid Cap' },
  '150211': { sheet: 'T0ME02', file: '69_baroda_bnpparibas_2024_09.xls', expectedHeader: 'Mid Cap' },
  // Multi Cap (YR04)
  '119353': { sheet: 'YR04', file: '69_baroda_bnpparibas_2024_09.xls', expectedHeader: 'Multi Cap' },
  '102021': { sheet: 'YR04', file: '69_baroda_bnpparibas_2024_09.xls', expectedHeader: 'Multi Cap' },

  // SBI Mutual Fund (27 schemes)
  // Corporate Bond (SCBF)
  '146215': { sheet: 'SCBF', file: '6_sbi_all_schemes_2024_09.xlsx', expectedHeader: 'Corporate Bond' },
  '146210': { sheet: 'SCBF', file: '6_sbi_all_schemes_2024_09.xlsx', expectedHeader: 'Corporate Bond' },
  '146208': { sheet: 'SCBF', file: '6_sbi_all_schemes_2024_09.xlsx', expectedHeader: 'Corporate Bond' },
  '146207': { sheet: 'SCBF', file: '6_sbi_all_schemes_2024_09.xlsx', expectedHeader: 'Corporate Bond' },
  '146216': { sheet: 'SCBF', file: '6_sbi_all_schemes_2024_09.xlsx', expectedHeader: 'Corporate Bond' },
  '146212': { sheet: 'SCBF', file: '6_sbi_all_schemes_2024_09.xlsx', expectedHeader: 'Corporate Bond' },
  // Credit Risk (SCRF)
  '119793': { sheet: 'SCRF', file: '6_sbi_all_schemes_2024_09.xlsx', expectedHeader: 'Credit Risk' },
  '119792': { sheet: 'SCRF', file: '6_sbi_all_schemes_2024_09.xlsx', expectedHeader: 'Credit Risk' },
  '102506': { sheet: 'SCRF', file: '6_sbi_all_schemes_2024_09.xlsx', expectedHeader: 'Credit Risk' },
  '102505': { sheet: 'SCRF', file: '6_sbi_all_schemes_2024_09.xlsx', expectedHeader: 'Credit Risk' },
  '118211': { sheet: 'SCRF', file: '6_sbi_all_schemes_2024_09.xlsx', expectedHeader: 'Credit Risk' },
  '119798': { sheet: 'SCRF', file: '6_sbi_all_schemes_2024_09.xlsx', expectedHeader: 'Credit Risk' },
  // Gilt Fund (SMGF)
  '101952': { sheet: 'SMGF', file: '6_sbi_all_schemes_2024_09.xlsx', expectedHeader: 'Gilt' },
  '100999': { sheet: 'SMGF', file: '6_sbi_all_schemes_2024_09.xlsx', expectedHeader: 'Gilt' },
  '101934': { sheet: 'SMGF', file: '6_sbi_all_schemes_2024_09.xlsx', expectedHeader: 'Gilt' },
  '101932': { sheet: 'SMGF', file: '6_sbi_all_schemes_2024_09.xlsx', expectedHeader: 'Gilt' },
  '119707': { sheet: 'SMGF', file: '6_sbi_all_schemes_2024_09.xlsx', expectedHeader: 'Gilt' },
  '119706': { sheet: 'SMGF', file: '6_sbi_all_schemes_2024_09.xlsx', expectedHeader: 'Gilt' },
  '101950': { sheet: 'SMGF', file: '6_sbi_all_schemes_2024_09.xlsx', expectedHeader: 'Gilt' },
  '101951': { sheet: 'SMGF', file: '6_sbi_all_schemes_2024_09.xlsx', expectedHeader: 'Gilt' },
  '101001': { sheet: 'SMGF', file: '6_sbi_all_schemes_2024_09.xlsx', expectedHeader: 'Gilt' },
  // Liquid Fund (SLF)
  '105274': { sheet: 'SLF', file: '6_sbi_all_schemes_2024_09.xlsx', expectedHeader: 'Liquid' },
  '105275': { sheet: 'SLF', file: '6_sbi_all_schemes_2024_09.xlsx', expectedHeader: 'Liquid' },
  '105281': { sheet: 'SLF', file: '6_sbi_all_schemes_2024_09.xlsx', expectedHeader: 'Liquid' },
  '119804': { sheet: 'SLF', file: '6_sbi_all_schemes_2024_09.xlsx', expectedHeader: 'Liquid' },
  '105282': { sheet: 'SLF', file: '6_sbi_all_schemes_2024_09.xlsx', expectedHeader: 'Liquid' },
  '105283': { sheet: 'SLF', file: '6_sbi_all_schemes_2024_09.xlsx', expectedHeader: 'Liquid' },

  // Nippon Life India (17 schemes)
  // Corporate Bond (IP)
  '118814': { sheet: 'IP', file: 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls', expectedHeader: 'Corporate Bond' },
  '109472': { sheet: 'IP', file: 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls', expectedHeader: 'Corporate Bond' },
  '118809': { sheet: 'IP', file: 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls', expectedHeader: 'Corporate Bond' },
  '118811': { sheet: 'IP', file: 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls', expectedHeader: 'Corporate Bond' },
  '118812': { sheet: 'IP', file: 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls', expectedHeader: 'Corporate Bond' },
  '125266': { sheet: 'IP', file: 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls', expectedHeader: 'Corporate Bond' },
  '118808': { sheet: 'IP', file: 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls', expectedHeader: 'Corporate Bond' },
  '100859': { sheet: 'IP', file: 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls', expectedHeader: 'Corporate Bond' },
  '100856': { sheet: 'IP', file: 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls', expectedHeader: 'Corporate Bond' },
  '125267': { sheet: 'IP', file: 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls', expectedHeader: 'Corporate Bond' },
  '100857': { sheet: 'IP', file: 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls', expectedHeader: 'Corporate Bond' },
  '100858': { sheet: 'IP', file: 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls', expectedHeader: 'Corporate Bond' },
  '109473': { sheet: 'IP', file: 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls', expectedHeader: 'Corporate Bond' },
  '118807': { sheet: 'IP', file: 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls', expectedHeader: 'Corporate Bond' },
  // Credit Risk (SD)
  '148262': { sheet: 'SD', file: 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls', expectedHeader: 'Credit Risk' },
  '112939': { sheet: 'SD', file: 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls', expectedHeader: 'Credit Risk' },
  '112938': { sheet: 'SD', file: 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls', expectedHeader: 'Credit Risk' },

  // Tata Mutual Fund (30 schemes)
  // Corporate Bond (TCORPBF) - 14 schemes
  '149352': { sheet: 'TCORPBF', file: '71_tata_all_schemes_2024_09.xlsx', expectedHeader: 'CORPORATE BOND' },
  '149363': { sheet: 'TCORPBF', file: '71_tata_all_schemes_2024_09.xlsx', expectedHeader: 'CORPORATE BOND' },
  '149360': { sheet: 'TCORPBF', file: '71_tata_all_schemes_2024_09.xlsx', expectedHeader: 'CORPORATE BOND' },
  '149353': { sheet: 'TCORPBF', file: '71_tata_all_schemes_2024_09.xlsx', expectedHeader: 'CORPORATE BOND' },
  '149362': { sheet: 'TCORPBF', file: '71_tata_all_schemes_2024_09.xlsx', expectedHeader: 'CORPORATE BOND' },
  '149351': { sheet: 'TCORPBF', file: '71_tata_all_schemes_2024_09.xlsx', expectedHeader: 'CORPORATE BOND' },
  '149358': { sheet: 'TCORPBF', file: '71_tata_all_schemes_2024_09.xlsx', expectedHeader: 'CORPORATE BOND' },
  '149356': { sheet: 'TCORPBF', file: '71_tata_all_schemes_2024_09.xlsx', expectedHeader: 'CORPORATE BOND' },
  '149355': { sheet: 'TCORPBF', file: '71_tata_all_schemes_2024_09.xlsx', expectedHeader: 'CORPORATE BOND' },
  '149361': { sheet: 'TCORPBF', file: '71_tata_all_schemes_2024_09.xlsx', expectedHeader: 'CORPORATE BOND' },
  '149364': { sheet: 'TCORPBF', file: '71_tata_all_schemes_2024_09.xlsx', expectedHeader: 'CORPORATE BOND' },
  '149359': { sheet: 'TCORPBF', file: '71_tata_all_schemes_2024_09.xlsx', expectedHeader: 'CORPORATE BOND' },
  '149357': { sheet: 'TCORPBF', file: '71_tata_all_schemes_2024_09.xlsx', expectedHeader: 'CORPORATE BOND' },
  '149354': { sheet: 'TCORPBF', file: '71_tata_all_schemes_2024_09.xlsx', expectedHeader: 'CORPORATE BOND' },
  // Liquid Fund (TFRSTF) - 6 schemes
  '153688': { sheet: 'TFRSTF', file: '71_tata_all_schemes_2024_09.xlsx', expectedHeader: 'LIQUID' },
  '153689': { sheet: 'TFRSTF', file: '71_tata_all_schemes_2024_09.xlsx', expectedHeader: 'LIQUID' },
  '101714': { sheet: 'TFRSTF', file: '71_tata_all_schemes_2024_09.xlsx', expectedHeader: 'LIQUID' },
  '119861': { sheet: 'TFRSTF', file: '71_tata_all_schemes_2024_09.xlsx', expectedHeader: 'LIQUID' },
  '119862': { sheet: 'TFRSTF', file: '71_tata_all_schemes_2024_09.xlsx', expectedHeader: 'LIQUID' },
  '102672': { sheet: 'TFRSTF', file: '71_tata_all_schemes_2024_09.xlsx', expectedHeader: 'LIQUID' },
  // Dynamic Bond (UNRESOLVED - NO ACTIVE SHEET) - 4 schemes
  '101909': { sheet: null, file: '71_tata_all_schemes_2024_09.xlsx', expectedHeader: 'Dynamic Bond' },
  '119097': { sheet: null, file: '71_tata_all_schemes_2024_09.xlsx', expectedHeader: 'Dynamic Bond' },
  '119098': { sheet: null, file: '71_tata_all_schemes_2024_09.xlsx', expectedHeader: 'Dynamic Bond' },
  '101224': { sheet: null, file: '71_tata_all_schemes_2024_09.xlsx', expectedHeader: 'Dynamic Bond' },
  // Medium Term (UNRESOLVED - NO ACTIVE SHEET, MERGED UNDER TCORPBF) - 4 schemes
  '119126': { sheet: null, file: '71_tata_all_schemes_2024_09.xlsx', expectedHeader: 'Medium Term' },
  '101703': { sheet: null, file: '71_tata_all_schemes_2024_09.xlsx', expectedHeader: 'Medium Term' },
  '101605': { sheet: null, file: '71_tata_all_schemes_2024_09.xlsx', expectedHeader: 'Medium Term' },
  '119127': { sheet: null, file: '71_tata_all_schemes_2024_09.xlsx', expectedHeader: 'Medium Term' },
  // Income Fund (UNRESOLVED - NO ACTIVE SHEET) - 2 schemes
  '119876': { sheet: null, file: '71_tata_all_schemes_2024_09.xlsx', expectedHeader: 'Income Fund' },
  '100418': { sheet: null, file: '71_tata_all_schemes_2024_09.xlsx', expectedHeader: 'Income Fund' },
};

async function runValidation() {
  const json500 = require('../data/backups/task24_proposed_first_500.json');
  const candidates99 = json500.schemes.filter(s => 
    ['sbi-mf', 'tata-mf', 'nippon-mf', 'baroda-bnp-paribas-mf'].includes(s.amcCode) &&
    s.portfolioStatus !== 'PORTFOLIO_VERIFIED'
  );

  console.log(`Starting Dry-Run Validation on ${candidates99.length} First 500 unverified candidates...\n`);

  let passCount = 0;
  let failCount = 0;
  let manualReviewCount = 0;

  const results = [];

  for (const c of candidates99) {
    const map = explicitMap99[c.schemeCode];
    if (!map) {
      failCount++;
      results.push({
        schemeCode: c.schemeCode,
        schemeName: c.schemeName,
        status: 'FAIL',
        reason: 'No explicit mapping defined in dictionary (FAIL-CLOSED)'
      });
      continue;
    }

    if (!map.sheet) {
      failCount++;
      results.push({
        schemeCode: c.schemeCode,
        schemeName: c.schemeName,
        status: 'FAIL',
        reason: `Scheme has no active disclosure sheet in official AMC workbook (${map.expectedHeader})`
      });
      continue;
    }

    const wb = workbooks[map.file];
    const ws = wb.Sheets[map.sheet];
    if (!ws) {
      failCount++;
      results.push({
        schemeCode: c.schemeCode,
        schemeName: c.schemeName,
        status: 'FAIL',
        reason: `Mapped sheet ${map.sheet} not found in ${map.file}`
      });
      continue;
    }

    // Inspect headers
    const rows = xlsx.utils.sheet_to_json(ws, { header: 1 });
    let headerText = '';
    for (let r = 0; r < Math.min(10, rows.length); r++) {
      if (rows[r]) {
        headerText += ' ' + rows[r].filter(x => x !== null && x !== undefined).join(' ');
      }
    }

    const headerMatch = headerText.toLowerCase().includes(map.expectedHeader.toLowerCase());
    if (!headerMatch) {
      failCount++;
      results.push({
        schemeCode: c.schemeCode,
        schemeName: c.schemeName,
        status: 'FAIL',
        reason: `Sheet header mismatch: Expected "${map.expectedHeader}", found "${headerText.slice(0, 80)}..."`
      });
      continue;
    }

    // Parse holdings
    let isinRows = 0;
    const isinSet = new Set();
    let duplicates = 0;

    for (const r of rows) {
      if (!r) continue;
      const isinCell = r.find(x => typeof x === 'string' && /^(IN[A-Z0-9]{10})$/.test(x.trim()));
      if (isinCell) {
        isinRows++;
        const isin = isinCell.trim();
        if (isinSet.has(isin)) {
          duplicates++;
        } else {
          isinSet.add(isin);
        }
      }
    }

    if (isinRows === 0) {
      failCount++;
      results.push({
        schemeCode: c.schemeCode,
        schemeName: c.schemeName,
        status: 'FAIL',
        reason: `Sheet ${map.sheet} contains zero valid ISIN holding rows`
      });
      continue;
    }

    passCount++;
    results.push({
      schemeCode: c.schemeCode,
      schemeName: c.schemeName,
      plan: c.planType,
      option: c.optionType,
      amcCode: c.amcCode,
      workbook: map.file,
      sheet: map.sheet,
      holdingsCount: isinRows,
      uniqueIsinCount: isinSet.size,
      duplicateIsins: duplicates,
      status: 'PASS',
      reason: 'Verified against official AMC workbook and active sheet'
    });
  }

  console.log('======================================================================');
  console.log('DRY-RUN VALIDATION SUMMARY (99 FIRST 500 CANDIDATES):');
  console.log(`  - TOTAL EVALUATED: ${candidates99.length}`);
  console.log(`  - PASS:            ${passCount}`);
  console.log(`  - FAIL:            ${failCount}`);
  console.log(`  - MANUAL REVIEW:   ${manualReviewCount}`);
  console.log('======================================================================\n');

  console.log('FAILURES BREAKDOWN:');
  const failures = results.filter(r => r.status === 'FAIL');
  failures.forEach((f, i) => {
    console.log(`  ${(i + 1).toString().padStart(2)}. AMFI: ${f.schemeCode} | ${f.schemeName} -> ${f.reason}`);
  });

  const outPath = path.resolve(__dirname, '../data/backups/task24b_candidates99_dry_run_results.json');
  fs.writeFileSync(outPath, JSON.stringify(results, null, 2));
  console.log(`\nDetailed dry run results saved to:\n  ${outPath}`);

  await prisma.$disconnect();
}

runValidation().catch(async (e) => {
  console.error(e);
  await prisma.$disconnect();
  process.exit(1);
});
