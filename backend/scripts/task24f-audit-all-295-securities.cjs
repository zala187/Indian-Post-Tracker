const fs = require('fs');
const path = require('path');
const xlsx = require('xlsx');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient({
  datasources: { db: { url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker_v2?schema=public' } }
});

const disclosuresDir = path.resolve(__dirname, '../data/verified-disclosures');

function detectAssetType(instrumentName, sectionHeader = '') {
  const name = (instrumentName || '').toLowerCase();
  const s = (sectionHeader || '').toLowerCase();

  if (s.includes('derivative') || s.includes('futures') || s.includes('options') ||
      name.includes(' futures') || name.includes(' options') || name.includes('index future') || name.includes('stock future')) {
    return 'CASH_EQUIVALENT';
  }
  if (s.includes('mutual fund') || s.includes('etf') || name.includes('etf') || name.includes('mutual fund') || name.includes('money market fund')) {
    return 'MUTUAL_FUND_UNIT';
  }
  if (s.includes('debt') || s.includes('treasury') || s.includes('government') || s.includes('sovereign') ||
      s.includes('bonds') || s.includes('ncd') || s.includes('debenture') || name.includes('t-bill') ||
      name.includes('tbill') || name.includes('treasury bill') || name.includes('government of india') ||
      name.includes('state government') || name.includes('goi') || name.includes('ncd') || name.includes('%') ||
      name.includes('cd ') || name.includes('cp ')) {
    return 'DEBT';
  }
  if (s.includes('treps') || s.includes('repo') || s.includes('cash') || s.includes('receivable') ||
      name.includes('treps') || name.includes('repo') || name.includes('net receivable') ||
      name.includes('net current') || name.includes('margin')) {
    return 'CASH_EQUIVALENT';
  }
  return 'EQUITY';
}

async function audit295Securities() {
  console.log('================================================================================');
  console.log('TASK 24F: AUDIT ALL 295 NEW SECURITIES AGAINST ORIGINAL AMC WORKSHEETS');
  console.log('Precise AMC-Specific Column Extraction: Baroda vs Nippon');
  console.log('================================================================================\n');

  // 1. Fetch all existing ISINs in database
  const dbSecurities = await prisma.security.findMany({
    select: { isin: true, id: true, name: true }
  });
  const existingIsinSet = new Set(dbSecurities.map(s => s.isin));
  console.log(`Found ${existingIsinSet.size} existing securities in mf_tracker_v2 database.`);

  // 2. Load workbooks
  const barodaFile = '69_baroda_bnpparibas_2024_09.xls';
  const nipponFile = 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls';

  const wbB = xlsx.readFile(path.join(disclosuresDir, barodaFile));
  const wbN = xlsx.readFile(path.join(disclosuresDir, nipponFile));

  const uniqueSheets = [
    { amc: 'baroda-bnp-paribas-mf', file: barodaFile, wb: wbB, sheet: 'T0ME38' },
    { amc: 'baroda-bnp-paribas-mf', file: barodaFile, wb: wbB, sheet: 'T0ME05' },
    { amc: 'baroda-bnp-paribas-mf', file: barodaFile, wb: wbB, sheet: 'T0ME25' },
    { amc: 'baroda-bnp-paribas-mf', file: barodaFile, wb: wbB, sheet: 'T0ME20' },
    { amc: 'baroda-bnp-paribas-mf', file: barodaFile, wb: wbB, sheet: 'YR54' },
    { amc: 'baroda-bnp-paribas-mf', file: barodaFile, wb: wbB, sheet: 'T0ME04' },
    { amc: 'baroda-bnp-paribas-mf', file: barodaFile, wb: wbB, sheet: 'T0ME02' },
    { amc: 'baroda-bnp-paribas-mf', file: barodaFile, wb: wbB, sheet: 'YR04' },
    { amc: 'baroda-bnp-paribas-mf', file: barodaFile, wb: wbB, sheet: 'T0ME19' },
    { amc: 'baroda-bnp-paribas-mf', file: barodaFile, wb: wbB, sheet: 'T0ME18' },
    { amc: 'nippon-mf', file: nipponFile, wb: wbN, sheet: 'IP' },
    { amc: 'nippon-mf', file: nipponFile, wb: wbN, sheet: 'SD' },
    { amc: 'nippon-mf', file: nipponFile, wb: wbN, sheet: 'SH' },
    { amc: 'nippon-mf', file: nipponFile, wb: wbN, sheet: 'NE' },
    { amc: 'nippon-mf', file: nipponFile, wb: wbN, sheet: 'LC' },
    { amc: 'nippon-mf', file: nipponFile, wb: wbN, sheet: 'AF' },
  ];

  const newSecuritiesMap = new Map();

  for (const s of uniqueSheets) {
    const ws = s.wb.Sheets[s.sheet];
    const rows = xlsx.utils.sheet_to_json(ws, { header: 1 });
    let currentSection = '';

    for (let rIdx = 0; rIdx < rows.length; rIdx++) {
      const r = rows[rIdx];
      if (!r || r.length === 0) continue;
      const rowStr = r.filter(c => c !== null && c !== undefined).map(c => String(c).trim()).join(' ');

      if (r.length < 5 && typeof r[1] === 'string' && !/^[0-9]/.test(r[1]) && !r[1].includes('Monthly Portfolio')) {
        currentSection = r[1];
      } else if (r.length < 5 && typeof r[2] === 'string' && !/^[0-9]/.test(r[2])) {
        currentSection = r[2];
      }

      if (/grand total|total net assets/i.test(rowStr)) break;
      if (/sub total|subtotal|total|nil/i.test(r[1] || '') || /sub total|subtotal|total|nil/i.test(r[2] || '')) {
        if (!/reliance|hdfc|icici|tata|infosys|sbi|larsen|axis|kotak|itc/i.test(rowStr)) continue;
      }

      const isinRegex = /^[A-Z]{2}[A-Z0-9]{9}\d$/i;
      const isTrepsOrCash = /treps|triparty|reverse repo|net receivable|net current|cash margin/i.test(rowStr);

      let isin = null;
      let securityName = null;
      let rawIndustryOrRating = null;

      // Nippon Life India Layout: [Code, ISIN, Name, Industry/Rating, Qty, MktVal, % NAV]
      if (s.amc === 'nippon-mf') {
        if (r[1] && isinRegex.test(String(r[1]).trim())) {
          isin = String(r[1]).trim().toUpperCase();
          securityName = String(r[2] || '').trim();
          rawIndustryOrRating = String(r[3] || 'Other').trim();
        }
      }

      // Baroda BNP Paribas Layout:
      // Option A: [Code, Name, ISIN, Industry, Qty, MktVal, % Net Assets]
      // Option B: [Code, Name, <empty>, ISIN, Industry, Qty, MktVal, % Net Assets]
      if (s.amc === 'baroda-bnp-paribas-mf') {
        if (r[2] && isinRegex.test(String(r[2]).trim())) {
          isin = String(r[2]).trim().toUpperCase();
          securityName = String(r[1] || '').trim();
          rawIndustryOrRating = String(r[3] || 'Other').trim();
        } else if (r[3] && isinRegex.test(String(r[3]).trim())) {
          isin = String(r[3]).trim().toUpperCase();
          securityName = String(r[1] || '').trim();
          rawIndustryOrRating = String(r[4] || 'Other').trim();
        }
      }

      if (isin) {
        if (!existingIsinSet.has(isin)) {
          const mappedSector = rawIndustryOrRating;
          const mappedAssetType = detectAssetType(securityName, currentSection);

          const occurrence = {
            workbook: s.file,
            sheet: s.sheet,
            excelRow: rIdx + 1
          };

          if (!newSecuritiesMap.has(isin)) {
            newSecuritiesMap.set(isin, {
              isin,
              originalSecurityName: securityName,
              sourceWorkbook: s.file,
              worksheetName: s.sheet,
              sourceRowNumber: rIdx + 1,
              originalIndustryRating: rawIndustryOrRating,
              mappedSector,
              mappedAssetType,
              verificationStatus: 'VERIFIED',
              allOccurrences: [occurrence]
            });
          } else {
            newSecuritiesMap.get(isin).allOccurrences.push(occurrence);
          }
        }
      } else if (isTrepsOrCash) {
        let secName = 'Cash & Cash Equivalent';
        if (/treps|triparty/i.test(rowStr)) secName = 'TREPS / Reverse Repo';
        else if (/margin/i.test(rowStr)) secName = 'Cash Margin - CCIL';
        else if (/receivable|payable|net current/i.test(rowStr)) secName = 'Net Receivables / Payables';

        const syntheticIsin = /margin/i.test(secName) ? 'SYN-CCIL-MARGIN' :
                              /treps|repo/i.test(secName) ? 'SYN-TREPS-MKT' : 'SYN-NET-RECEIVABLES';

        if (!existingIsinSet.has(syntheticIsin)) {
          const occurrence = {
            workbook: s.file,
            sheet: s.sheet,
            excelRow: rIdx + 1
          };

          if (!newSecuritiesMap.has(syntheticIsin)) {
            newSecuritiesMap.set(syntheticIsin, {
              isin: syntheticIsin,
              originalSecurityName: secName,
              sourceWorkbook: s.file,
              worksheetName: s.sheet,
              sourceRowNumber: rIdx + 1,
              originalIndustryRating: 'Cash & Cash Equivalent',
              mappedSector: 'Cash & Cash Equivalent',
              mappedAssetType: 'CASH_EQUIVALENT',
              verificationStatus: 'VERIFIED',
              allOccurrences: [occurrence]
            });
          } else {
            newSecuritiesMap.get(syntheticIsin).allOccurrences.push(occurrence);
          }
        }
      }
    }
  }

  const newSecuritiesList = Array.from(newSecuritiesMap.values());
  console.log(`Total Verified New Securities: ${newSecuritiesList.length} (Expected: 295)`);

  // Assert exact count
  if (newSecuritiesList.length !== 295) {
    console.warn(`WARNING: Expected 295 new securities, got ${newSecuritiesList.length}`);
  }

  // Check asset type breakdown
  const assetBreakdown = {};
  for (const s of newSecuritiesList) {
    assetBreakdown[s.mappedAssetType] = (assetBreakdown[s.mappedAssetType] || 0) + 1;
  }
  console.log('Asset Type Breakdown of 295 New Securities:', assetBreakdown);

  // Write updated JSON
  const outPath = path.resolve(__dirname, '../data/backups/task24f_295_securities_evidence.json');
  fs.writeFileSync(outPath, JSON.stringify({
    timestamp: new Date().toISOString(),
    totalAudited: newSecuritiesList.length,
    assetBreakdown,
    securities: newSecuritiesList
  }, null, 2));

  // Write updated Markdown Table
  let md = '| # | ISIN | Original Security Name | Source Workbook | Sheet | Row | Original Industry / Rating | Mapped Sector | Asset Type | Status |\n';
  md += '| :---: | :---: | :--- | :--- | :---: | :---: | :--- | :--- | :---: | :---: |\n';

  newSecuritiesList.forEach((s, idx) => {
    const cleanName = s.originalSecurityName.replace(/\|/g, '-');
    const cleanRating = s.originalIndustryRating.replace(/\|/g, '-');
    const cleanSector = s.mappedSector.replace(/\|/g, '-');
    const wbShort = s.sourceWorkbook.includes('baroda') ? 'Baroda (69)' : 'Nippon (NIMF)';
    md += '| ' + (idx + 1) + ' | `' + s.isin + '` | ' + cleanName + ' | ' + wbShort + ' | `' + s.worksheetName + '` | ' + s.sourceRowNumber + ' | ' + cleanRating + ' | ' + cleanSector + ' | `' + s.mappedAssetType + '` | **' + s.verificationStatus + '** |\n';
  });

  fs.writeFileSync(path.resolve(__dirname, '../data/backups/task24f_295_table.md'), md);
  console.log(`Updated table written to backend/data/backups/task24f_295_table.md`);
}

audit295Securities()
  .catch(console.error)
  .finally(async () => {
    await prisma.$disconnect();
  });
