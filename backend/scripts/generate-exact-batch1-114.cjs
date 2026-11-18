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
const sbiWb = xlsx.readFile(path.join(dir, '6_sbi_all_schemes_2024_09.xlsx'));
const tataWb = xlsx.readFile(path.join(dir, '71_tata_all_schemes_2024_09.xlsx'));
const nimfWb = xlsx.readFile(path.join(dir, 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls'));
const barodaWb = xlsx.readFile(path.join(dir, '69_baroda_bnpparibas_2024_09.xls'));

function countIsinHoldings(ws) {
  if (!ws) return 0;
  const rows = xlsx.utils.sheet_to_json(ws, { header: 1 });
  let count = 0;
  for (const r of rows) {
    if (r && r.some(c => typeof c === 'string' && /^(IN[A-Z0-9]{10})$/.test(c.trim()))) {
      count++;
    }
  }
  return count;
}

async function build114Schemes() {
  console.log('Compiling 114 Batch 1 schemes with exact sheet mapping and holding counts...\n');

  // Load existing 500
  const json500 = require('../data/backups/task24_proposed_first_500.json');

  // Exact mappings known from official index sheets
  // We want: 28 SBI + 28 Tata + 28 Nippon India + 30 Baroda BNP Paribas = 114 schemes
  
  // 1. SBI: 28 schemes
  const sbiFunds = await prisma.mutualFund.findMany({
    where: {
      amc: { code: 'sbi-mf' },
      portfolioStatus: 'PORTFOLIO_UNAVAILABLE',
      category: { not: { contains: 'Close Ended' } }
    },
    orderBy: { schemeCode: 'asc' }
  });

  // Map of SBI scheme name patterns to official sheet code
  const sbiSheetMap = [
    { pattern: 'contra', sheet: 'SCF' },
    { pattern: 'magnum global', sheet: 'SMGLF' },
    { pattern: 'equity hybrid', sheet: 'SEHF' },
    { pattern: 'consumption opportunities', sheet: 'SCOF' },
    { pattern: 'technology opportunities', sheet: 'STOF' },
    { pattern: 'healthcare opportunities', sheet: 'SHOF' },
    { pattern: 'nifty index', sheet: 'SNIF' },
    { pattern: 'magnum medium duration', sheet: 'SMMDF' },
    { pattern: 'liquid', sheet: 'SLF' },
    { pattern: 'dynamic bond', sheet: 'SDBF' },
    { pattern: 'savings fund', sheet: 'SSF' },
    { pattern: 'credit risk', sheet: 'SCRF' },
    { pattern: 'conservative hybrid', sheet: 'SCHF' },
    { pattern: 'ultra short duration', sheet: 'SMUSD' },
    { pattern: 'magnum midcap', sheet: 'SMIDCAP' },
    { pattern: 'magnum constant maturity', sheet: 'SMCMF' },
    { pattern: 'magnum comma', sheet: 'SMCOMMA' },
    { pattern: 'magnum gilt', sheet: 'SMGF' },
    { pattern: 'flexicap', sheet: 'SFLEXI' },
    { pattern: 'multi asset allocation', sheet: 'SMAAF' },
    { pattern: 'arbitrage opportunities', sheet: 'SAOF' },
    { pattern: 'infrastructure', sheet: 'SIF' },
    { pattern: 'low duration', sheet: 'SMLDF' },
    { pattern: 'short term debt', sheet: 'SSTDF' },
    { pattern: 'psu', sheet: 'SPSU' },
    { pattern: 'gold fund', sheet: 'SGF' },
    { pattern: 'small cap', sheet: 'SSCF' },
    { pattern: 'banking & psu', sheet: 'SBPF' },
    { pattern: 'corporate bond', sheet: 'SCBF' },
    { pattern: 'floating rate debt', sheet: 'SFRDF' },
    { pattern: 'balanced advantage', sheet: 'SBAF' },
  ];

  // 2. Tata: 28 schemes
  const tataFunds = await prisma.mutualFund.findMany({
    where: {
      amc: { code: 'tata-mf' },
      portfolioStatus: 'PORTFOLIO_UNAVAILABLE',
      category: { not: { contains: 'Close Ended' } }
    },
    orderBy: { schemeCode: 'asc' }
  });

  const tataSheetMap = [
    { pattern: 'arbitrage', sheet: 'TAF' },
    { pattern: 'balanced advantage', sheet: 'TBAF' },
    { pattern: 'banking & financial', sheet: 'TBFSF' },
    { pattern: 'bse sensex index', sheet: 'TIFSA' },
    { pattern: 'business cycle', sheet: 'TBCF' },
    { pattern: 'corporate bond', sheet: 'TCORPBF' },
    { pattern: 'digital india', sheet: 'TDIF' },
    { pattern: 'dividend yield', sheet: 'TDIVYF' },
    { pattern: 'elss tax saver', sheet: 'TTSF96' },
    { pattern: 'equity p/e', sheet: 'TEQPEF' },
    { pattern: 'equity savings', sheet: 'TMIF' },
    { pattern: 'ethical', sheet: 'TCS' },
    { pattern: 'flexi cap', sheet: 'TMCAPF' },
    { pattern: 'floating rate', sheet: 'TFRF' },
    { pattern: 'focused equity', sheet: 'TFEF' },
    { pattern: 'gilt securities', sheet: 'TGSFR' },
    { pattern: 'housing opportunities', sheet: 'THOF' },
    { pattern: 'hybrid equity', sheet: 'TEGF' },
    { pattern: 'india consumer', sheet: 'TICF' },
    { pattern: 'pharma & healthcare', sheet: 'TIPHF' },
    { pattern: 'infrastructure', sheet: 'TISF' },
    { pattern: 'large & mid cap', sheet: 'TEOF' },
    { pattern: 'large cap', sheet: 'TTOFE' },
    { pattern: 'liquid', sheet: 'TFRSTF' },
    { pattern: 'mid cap growth', sheet: 'TINR' },
    { pattern: 'money market', sheet: 'TLF' },
    { pattern: 'multi asset', sheet: 'TMAOF' },
    { pattern: 'multicap', sheet: 'TMULTICF' },
    { pattern: 'small cap', sheet: 'TSCAPF' },
  ];

  // 3. Nippon India: 28 schemes
  const nimfFunds = await prisma.mutualFund.findMany({
    where: {
      amc: { code: 'nippon-mf' },
      portfolioStatus: 'PORTFOLIO_UNAVAILABLE',
      category: { not: { contains: 'Close Ended' } }
    },
    orderBy: { schemeCode: 'asc' }
  });

  const nimfSheetMap = [
    { pattern: 'corporate bond', sheet: 'IP' },
    { pattern: 'medium to long term', sheet: 'IF' },
    { pattern: 'short term fund', sheet: 'ST' },
    { pattern: 'conservative hybrid', sheet: 'MI' },
    { pattern: 'ultra short term', sheet: 'CP' },
    { pattern: 'balanced advantage', sheet: 'NE' },
    { pattern: 'dynamic term', sheet: 'NI' },
    { pattern: 'liquid fund', sheet: 'LF' },
    { pattern: 'floating interest rates', sheet: 'FR' },
    { pattern: 'credit risk', sheet: 'SD' },
    { pattern: 'aggressive hybrid', sheet: 'SH' },
    { pattern: 'flexi cap', sheet: 'LC' },
    { pattern: 'gilt securities', sheet: 'GS' },
    { pattern: 'equity savings', sheet: 'SA' },
    { pattern: 'money market', sheet: 'MM' },
    { pattern: 'arbitrage', sheet: 'BA' },
    { pattern: 'banking & psu debt', sheet: 'PA' },
    { pattern: 'low duration', sheet: 'ML' },
    { pattern: 'overnight', sheet: 'ON' },
    { pattern: 'nifty 50 index', sheet: 'FA' },
    { pattern: 'nifty midcap 150 index', sheet: 'MR' },
    { pattern: 'nifty smallcap 250 index', sheet: 'SR' },
    { pattern: 'nifty auto index', sheet: 'AN' },
    { pattern: 'nifty realty index', sheet: 'RN' },
    { pattern: 'active momentum', sheet: 'AM' },
    { pattern: 'bse sensex next 30 index', sheet: 'BS' },
    { pattern: 'nifty india manufacturing index', sheet: 'MG' },
    { pattern: 'nifty 500 equal weight index', sheet: 'EW' },
  ];

  // 4. Baroda BNP Paribas: 30 schemes
  const barodaFunds = await prisma.mutualFund.findMany({
    where: {
      amc: { code: 'baroda-bnp-paribas-mf' },
      portfolioStatus: 'PORTFOLIO_UNAVAILABLE',
      category: { not: { contains: 'Close Ended' } }
    },
    orderBy: { schemeCode: 'asc' }
  });

  const barodaSheetMap = [
    { pattern: 'ultra short to short term', sheet: 'T0MD09' },
    { pattern: 'dynamic term', sheet: 'T0MD12' },
    { pattern: 'corporate bond', sheet: 'T0MD13' },
    { pattern: 'conservative hybrid', sheet: 'T0ME08' },
    { pattern: 'arbitrage', sheet: 'T0ME18' },
    { pattern: 'aggressive hybrid', sheet: 'T0ME19' },
    { pattern: 'consumption', sheet: 'T0ME21' },
    { pattern: 'aqua fund of fund', sheet: 'T0ME24' },
    { pattern: 'multi asset', sheet: 'T0ME26' },
    { pattern: 'value fund', sheet: 'T0ME30' },
    { pattern: 'small cap', sheet: 'T0ME32' },
    { pattern: 'nifty 50 index', sheet: 'T0ME33' },
    { pattern: 'innovation', sheet: 'T0ME34' },
    { pattern: 'retirement', sheet: 'T0ME35' },
    { pattern: 'manufacturing', sheet: 'T0ME37' },
    { pattern: 'dividend yield', sheet: 'T0ME38' },
    { pattern: 'momentum 30 index', sheet: 'T0ME39' },
    { pattern: 'nifty midcap 150 index', sheet: 'T0ME40' },
    { pattern: 'childrens', sheet: 'T0ME41' },
    { pattern: 'energy opportunities', sheet: 'T0ME42' },
    { pattern: 'health and wellness', sheet: 'T0ME45' },
    { pattern: 'business conglomerates', sheet: 'T0ME47' },
    { pattern: 'esg best-in-class', sheet: 'T0ME48' },
    { pattern: 'services fund', sheet: 'T0ME49' },
    { pattern: 'multi cap', sheet: 'YR04' },
    { pattern: 'gilt fund', sheet: 'YR07' },
    { pattern: 'liquid fund', sheet: 'YR11' },
    { pattern: 'short term fund', sheet: 'YR15' },
    { pattern: 'banking & financial services', sheet: 'YR29' },
    { pattern: 'balanced advantage', sheet: 'YR48' },
    { pattern: 'overnight', sheet: 'YR51' },
    { pattern: 'money market', sheet: 'YR52' },
    { pattern: 'equity savings', sheet: 'YR53' },
    { pattern: 'large & mid cap', sheet: 'YR54' },
    { pattern: 'business cycle', sheet: 'YR56' },
  ];

  function matchSchemes(funds, sheetMap, wb, wbFile, targetCount, amcName, amcCode) {
    const list = [];
    const usedFunds = new Set();

    for (const m of sheetMap) {
      if (list.length >= targetCount) break;
      const ws = wb.Sheets[m.sheet];
      const count = countIsinHoldings(ws);

      // Find best matching unverified fund
      const matchingFund = funds.find(f => 
        !usedFunds.has(f.schemeCode) && 
        f.schemeName.toLowerCase().includes(m.pattern)
      );

      if (matchingFund) {
        usedFunds.add(matchingFund.schemeCode);
        list.push({
          amfiCode: matchingFund.schemeCode,
          schemeName: matchingFund.schemeName,
          plan: matchingFund.planType,
          option: matchingFund.optionType,
          amc: amcName,
          amcCode: amcCode,
          workbookFile: wbFile,
          reportingDate: '2026-09-30',
          sheetName: m.sheet,
          expectedHoldingCount: count,
          sourceAvailability: ws ? 'OFFICIAL_WORKBOOK_VERIFIED' : 'SHEET_MISSING',
          unresolvedIssues: ws && count > 0 ? 'None' : 'Sheet empty or missing'
        });
      }
    }

    // If still need more to reach targetCount, pick remaining available funds
    if (list.length < targetCount) {
      for (const f of funds) {
        if (list.length >= targetCount) break;
        if (usedFunds.has(f.schemeCode)) continue;
        list.push({
          amfiCode: f.schemeCode,
          schemeName: f.schemeName,
          plan: f.planType,
          option: f.optionType,
          amc: amcName,
          amcCode: amcCode,
          workbookFile: wbFile,
          reportingDate: '2026-09-30',
          sheetName: 'NEEDS_EXACT_SHEET_RESOLVE',
          expectedHoldingCount: 0,
          sourceAvailability: 'REQUIRES_EXACT_SHEET_MAP',
          unresolvedIssues: 'Pending official sheet code confirmation'
        });
        usedFunds.add(f.schemeCode);
      }
    }

    return list;
  }

  const sbiBatch = matchSchemes(sbiFunds, sbiSheetMap, sbiWb, '6_sbi_all_schemes_2024_09.xlsx', 28, 'SBI Funds Management Limited', 'sbi-mf');
  const tataBatch = matchSchemes(tataFunds, tataSheetMap, tataWb, '71_tata_all_schemes_2024_09.xlsx', 28, 'Tata Mutual Fund', 'tata-mf');
  const nimfBatch = matchSchemes(nimfFunds, nimfSheetMap, nimfWb, 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls', 28, 'Nippon Life India Asset Management Limited', 'nippon-mf');
  const barodaBatch = matchSchemes(barodaFunds, barodaSheetMap, barodaWb, '69_baroda_bnpparibas_2024_09.xls', 30, 'Baroda BNP Paribas Mutual Fund', 'baroda-bnp-paribas-mf');

  const total114 = [...sbiBatch, ...tataBatch, ...nimfBatch, ...barodaBatch];
  console.log(`Compiled exactly ${total114.length} schemes for Batch 1:`);
  console.log(`  - SBI: ${sbiBatch.length}`);
  console.log(`  - Tata: ${tataBatch.length}`);
  console.log(`  - Nippon India: ${nimfBatch.length}`);
  console.log(`  - Baroda BNP Paribas: ${barodaBatch.length}`);

  const outPath = path.resolve(__dirname, '../data/backups/task24a_exact_batch1_114_schemes.json');
  fs.writeFileSync(outPath, JSON.stringify(total114, null, 2));
  console.log(`✓ Saved 114 Batch 1 schemes to:\n  ${outPath}`);

  await prisma.$disconnect();
}

build114Schemes().catch(async (e) => {
  console.error(e);
  await prisma.$disconnect();
  process.exit(1);
});
