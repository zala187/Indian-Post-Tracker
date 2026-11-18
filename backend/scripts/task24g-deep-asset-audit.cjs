const fs = require('fs');
const path = require('path');
const xlsx = require('xlsx');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient({
  datasources: { db: { url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker_v2?schema=public' } }
});

const disclosuresDir = path.resolve(__dirname, '../data/verified-disclosures');

async function main() {
  console.log('================================================================================');
  console.log('TASK 24G: COMPREHENSIVE ASSET TYPE RECONCILIATION FOR ALL 295 NEW SECURITIES');
  console.log('================================================================================\n');

  // Load Task 24E and Task 24F evidence
  const sec24f = JSON.parse(fs.readFileSync(path.resolve(__dirname, '../data/backups/task24f_295_securities_evidence.json')));

  const barodaFile = '69_baroda_bnpparibas_2024_09.xls';
  const nipponFile = 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls';
  const wbB = xlsx.readFile(path.join(disclosuresDir, barodaFile));
  const wbN = xlsx.readFile(path.join(disclosuresDir, nipponFile));

  // Build a map of sheet sections for each row
  // We want to know the EXACT section title in the Excel sheet for each security row!
  function getSectionForSecurity(file, sheetName, rowNumber) {
    const wb = file.includes('baroda') ? wbB : wbN;
    const ws = wb.Sheets[sheetName];
    const rows = xlsx.utils.sheet_to_json(ws, { header: 1 });
    let currentMainSection = '';
    let currentSubSection = '';

    for (let i = 0; i < rowNumber; i++) {
      const r = rows[i];
      if (!r || r.length === 0) continue;
      // In Baroda:
      // Row length < 4, r[1] has section title like "Equity & Equity related", "Debt Instruments", "Mutual Fund Units", "Reverse Repo / TREPS"
      // Sub-section like "(a) Listed / awaiting listing on Stock Exchanges", "(b) Privately Placed / Unlisted", "(a) Units of InvITs", etc.
      if (file.includes('baroda')) {
        if (r.length < 5 && typeof r[1] === 'string' && !/^[0-9]/.test(r[1]) && !r[1].includes('Monthly Portfolio') && !r[1].includes('Name of')) {
          if (r[1].startsWith('(')) {
            currentSubSection = r[1].trim();
          } else {
            currentMainSection = r[1].trim();
            currentSubSection = '';
          }
        }
      } else {
        // In Nippon:
        // Section headers are usually in r[1] or r[2]
        if (r.length < 5) {
          const text = (r[1] || r[2] || '').toString().trim();
          if (text && !/^[0-9]/.test(text) && !text.includes('Monthly Portfolio') && !text.includes('ISIN')) {
            if (text.startsWith('(')) {
              currentSubSection = text;
            } else {
              currentMainSection = text;
              currentSubSection = '';
            }
          }
        }
      }
    }
    return { mainSection: currentMainSection, subSection: currentSubSection };
  }

  // Authoritative classification engine
  const reconciledSecurities = [];
  const changesFrom24F = [];

  for (const s of sec24f.securities) {
    const sectionInfo = getSectionForSecurity(s.sourceWorkbook, s.worksheetName, s.sourceRowNumber);
    const secName = s.originalSecurityName;
    const nameLower = secName.toLowerCase();
    const indRating = s.originalIndustryRating;
    const isin = s.isin;

    let authoritativeType = 'EQUITY';
    let rationale = '';

    // 1. Synthetic Cash / Margin
    if (isin.startsWith('SYN-') || nameLower.includes('margin') || nameLower.includes('treps') || nameLower.includes('repo')) {
      authoritativeType = 'CASH_EQUIVALENT';
      rationale = 'Synthetic cash clearing token or TREPS/repo margin';
    }
    // 2. Mutual Fund Units
    else if (
      nameLower.includes('mutual fund') ||
      nameLower.includes('money market fund') ||
      nameLower.includes('liquid fund') ||
      nameLower.includes('growth plan') ||
      sectionInfo.mainSection.toLowerCase().includes('mutual fund') ||
      isin.startsWith('INF')
    ) {
      authoritativeType = 'MUTUAL_FUND_UNIT';
      rationale = 'Underlying mutual fund scheme units (ISIN prefix INF / Mutual Fund section)';
    }
    // 3. Debt Instruments
    // Criteria:
    // a) Has interest coupon e.g. "7.46%", "8.4%", "8.2%", "5%"
    // b) Has debt maturity date e.g. "MD 18/02/2027", "(20/02/2027)"
    // c) Instrument name contains Tbill, Treasury Bill, Government of India, State Government, G-Sec, GOI, Zero Coupon, FRN, Commercial Paper, CP, Certificate of Deposit, CD, NCD, Debenture
    // d) Located under official AMC "Debt Instruments" or "Government Securities" or "Treasury Bills" section
    else if (
      /(?:^|\s)[0-9]+(?:\.[0-9]+)?%/.test(secName) ||
      nameLower.includes('tbill') ||
      nameLower.includes('t-bill') ||
      nameLower.includes('treasury bill') ||
      nameLower.includes('government of india') ||
      nameLower.includes('state government') ||
      nameLower.includes('sovereign') ||
      nameLower.includes('zero coupon') ||
      nameLower.includes('ncd') ||
      nameLower.includes('debenture') ||
      nameLower.includes('commercial paper') ||
      nameLower.includes('certificate of deposit') ||
      nameLower.includes('floating rate') ||
      nameLower.includes('frb') ||
      sectionInfo.mainSection.toLowerCase().includes('debt') ||
      sectionInfo.mainSection.toLowerCase().includes('money market') ||
      sectionInfo.mainSection.toLowerCase().includes('government securities') ||
      isin.startsWith('IN00') || // Central Govt ISIN
      isin.startsWith('IN1') || isin.startsWith('IN2') || isin.startsWith('IN3') // State Govt ISINs
    ) {
      authoritativeType = 'DEBT';
      rationale = 'Fixed-income security (coupon, maturity date, or G-Sec/T-bill/corporate bond section)';
    }
    // 4. InvIT / REIT Units
    // In Indian regulations and database schema:
    // Trust units (without coupon/debt maturity) held in equity portfolios are EQUITY (or trust units).
    // Let's check if it's trust units vs debt debentures issued by trust
    else if (nameLower.includes('trust') || nameLower.includes('reit') || nameLower.includes('invit')) {
      // Check if it has coupon or debt terms
      if (/(?:^|\s)[0-9]+(?:\.[0-9]+)?%/.test(secName) || nameLower.includes('bond') || nameLower.includes('debenture')) {
        authoritativeType = 'DEBT';
        rationale = 'Debt debenture / bond issued by REIT/InvIT';
      } else {
        authoritativeType = 'EQUITY';
        rationale = 'Trust unit held in equity portfolio (classified as EQUITY in schema)';
      }
    }
    // 5. Listed Equity Shares
    else {
      authoritativeType = 'EQUITY';
      rationale = 'Common equity stock listed on stock exchanges';
    }

    if (authoritativeType !== s.mappedAssetType) {
      changesFrom24F.push({
        isin,
        name: secName,
        fromType: s.mappedAssetType,
        toType: authoritativeType,
        rationale,
        section: `${sectionInfo.mainSection} -> ${sectionInfo.subSection}`
      });
    }

    reconciledSecurities.push({
      ...s,
      mainSection: sectionInfo.mainSection,
      subSection: sectionInfo.subSection,
      assetType24E: s.assetType24E || 'TBD',
      assetType24F: s.mappedAssetType,
      authoritativeAssetType: authoritativeType,
      rationale
    });
  }

  console.log(`Changes between Task 24F and Authoritative Classification: ${changesFrom24F.length}`);
  if (changesFrom24F.length > 0) {
    console.log('Changed Records:', JSON.stringify(changesFrom24F, null, 2));
  } else {
    console.log('Zero discrepancies found against Task 24F! All 295 classifications in Task 24F match authoritative rules.');
  }

  // Summary counts
  const authoritativeCounts = {};
  for (const s of reconciledSecurities) {
    authoritativeCounts[s.authoritativeAssetType] = (authoritativeCounts[s.authoritativeAssetType] || 0) + 1;
  }
  console.log('\nAuthoritative Asset Type Distribution:', authoritativeCounts);

  // Write detailed reconciliation JSON
  fs.writeFileSync(path.resolve(__dirname, '../data/backups/task24g_reconciliation.json'), JSON.stringify({
    timestamp: new Date().toISOString(),
    totalSecurities: reconciledSecurities.length,
    task24eCounts: { EQUITY: 262, DEBT: 31, MUTUAL_FUND_UNIT: 1, CASH_EQUIVALENT: 1 },
    task24fCounts: { EQUITY: 64, DEBT: 227, MUTUAL_FUND_UNIT: 3, CASH_EQUIVALENT: 1 },
    authoritativeCounts,
    changesCount: changesFrom24F.length,
    changes: changesFrom24F,
    reconciledSecurities
  }, null, 2));

  console.log('Saved to backend/data/backups/task24g_reconciliation.json');
}

main()
  .catch(console.error)
  .finally(async () => {
    await prisma.$disconnect();
  });
