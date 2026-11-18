const fs = require('fs');
const path = require('path');
const xlsx = require('xlsx');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient({
  datasources: { db: { url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker_v2?schema=public' } }
});

const manifest = JSON.parse(fs.readFileSync(path.resolve(__dirname, '../data/backups/task24d_import_manifest.json')));
const disclosuresDir = path.resolve(__dirname, '../data/verified-disclosures');

async function main() {
  console.log('================================================================================');
  console.log('TASK 24E: SECURITY VALIDATION AUDIT (581 UNIQUE ISINS)');
  console.log('================================================================================\n');

  const wbB = xlsx.readFile(path.join(disclosuresDir, '69_baroda_bnpparibas_2024_09.xls'));
  const wbN = xlsx.readFile(path.join(disclosuresDir, 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls'));

  // Re-extract all instruments across all 16 unique sheets with exact metadata
  const isinMasterMap = new Map();

  const uniqueSheets = [
    { amc: 'baroda', wb: wbB, sheet: 'T0ME38' },
    { amc: 'baroda', wb: wbB, sheet: 'T0ME05' },
    { amc: 'baroda', wb: wbB, sheet: 'T0ME25' },
    { amc: 'baroda', wb: wbB, sheet: 'T0ME20' },
    { amc: 'baroda', wb: wbB, sheet: 'YR54' },
    { amc: 'baroda', wb: wbB, sheet: 'T0ME04' },
    { amc: 'baroda', wb: wbB, sheet: 'T0ME02' },
    { amc: 'baroda', wb: wbB, sheet: 'YR04' },
    { amc: 'baroda', wb: wbB, sheet: 'T0ME19' },
    { amc: 'baroda', wb: wbB, sheet: 'T0ME18' },
    { amc: 'nippon', wb: wbN, sheet: 'IP' },
    { amc: 'nippon', wb: wbN, sheet: 'SD' },
    { amc: 'nippon', wb: wbN, sheet: 'SH' },
    { amc: 'nippon', wb: wbN, sheet: 'NE' },
    { amc: 'nippon', wb: wbN, sheet: 'LC' },
    { amc: 'nippon', wb: wbN, sheet: 'AF' },
  ];

  for (const s of uniqueSheets) {
    const ws = s.wb.Sheets[s.sheet];
    const rows = xlsx.utils.sheet_to_json(ws, { header: 1 });
    let currentSection = '';

    for (const r of rows) {
      if (!r || r.length === 0) continue;
      const rowStr = r.filter(c => c !== null && c !== undefined).map(c => String(c).trim()).join(' ');

      if (r.length < 5 && typeof r[1] === 'string' && !/^[0-9]/.test(r[1]) && !r[1].includes('Monthly Portfolio')) {
        currentSection = r[1];
      }

      if (/grand total|total net assets/i.test(rowStr)) break;
      if (/sub total|subtotal|total|nil/i.test(r[1] || '') || /sub total|subtotal|total|nil/i.test(r[2] || '')) {
        if (!/reliance|hdfc|icici|tata|infosys|sbi|larsen|axis|kotak|itc/i.test(rowStr)) continue;
      }

      const isinIdx = r.findIndex(c => typeof c === 'string' && /^[A-Z]{2}[A-Z0-9]{9}\d$/i.test(c.trim()));
      const isTrepsOrCash = /treps|triparty|reverse repo|net receivable|net current|cash margin/i.test(rowStr);

      if (isinIdx !== -1) {
        const isin = String(r[isinIdx]).trim().toUpperCase();
        let securityName = 'Unknown';
        for (let c = isinIdx - 1; c >= 0; c--) {
          if (typeof r[c] === 'string' && r[c].trim().length > 2 && !/^[A-Z0-9]{4,8}$/.test(r[c].trim())) {
            securityName = r[c].trim();
            break;
          }
        }
        const sector = typeof r[isinIdx + 1] === 'string' ? r[isinIdx + 1].trim() : 'Other';

        let assetType = 'EQUITY';
        const sLower = currentSection.toLowerCase();
        const nLower = securityName.toLowerCase();
        if (sLower.includes('derivative') || sLower.includes('futures') || nLower.includes(' futures') || nLower.includes(' options')) {
          assetType = 'CASH_EQUIVALENT';
        } else if (sLower.includes('debt') || sLower.includes('treasury') || sLower.includes('government') || sLower.includes('bonds') ||
                   nLower.includes('t-bill') || nLower.includes('tbill') || nLower.includes('government of india') || nLower.includes('state government') ||
                   nLower.includes('%') || nLower.includes('ncd') || nLower.includes('cd ') || nLower.includes('cp ')) {
          assetType = 'DEBT';
        } else if (sLower.includes('mutual fund') || nLower.includes('etf')) {
          assetType = 'MUTUAL_FUND_UNIT';
        }

        if (!isinMasterMap.has(isin)) {
          isinMasterMap.set(isin, { isin, securityName, sector, assetType, sources: [`${s.amc}:${s.sheet}`] });
        } else {
          isinMasterMap.get(isin).sources.push(`${s.amc}:${s.sheet}`);
        }
      } else if (isTrepsOrCash) {
        let securityName = 'Cash & Cash Equivalent';
        if (/treps|triparty/i.test(rowStr)) securityName = 'TREPS / Reverse Repo';
        else if (/margin/i.test(rowStr)) securityName = 'Cash Margin - CCIL';
        else if (/receivable|payable|net current/i.test(rowStr)) securityName = 'Net Receivables / Payables';

        const isin = /margin/i.test(securityName) ? 'SYN-CCIL-MARGIN' :
                     /treps|repo/i.test(securityName) ? 'SYN-TREPS-MKT' : 'SYN-NET-RECEIVABLES';

        if (!isinMasterMap.has(isin)) {
          isinMasterMap.set(isin, { isin, securityName, sector: 'Cash & Cash Equivalent', assetType: 'CASH_EQUIVALENT', sources: [`${s.amc}:${s.sheet}`] });
        } else {
          isinMasterMap.get(isin).sources.push(`${s.amc}:${s.sheet}`);
        }
      }
    }
  }

  console.log(`Total Extracted Unique ISINs across all 16 sheets: ${isinMasterMap.size}`);

  // Query Database for Existing Securities
  const allIsins = Array.from(isinMasterMap.keys());
  const dbSecurities = await prisma.security.findMany({
    where: { isin: { in: allIsins } }
  });

  const dbIsinMap = new Map();
  for (const s of dbSecurities) {
    dbIsinMap.set(s.isin, s);
  }

  console.log(`- Existing Securities in Database: ${dbSecurities.length} (Expected: 286)`);
  console.log(`- New Securities to be Created:    ${allIsins.length - dbSecurities.length} (Expected: 295)\n`);

  // Verify Existing Securities
  console.log('--- AUDITING 286 EXISTING SECURITIES ---');
  let existingValid = 0;
  for (const dbSec of dbSecurities) {
    const isinValid = /^[A-Z]{2}[A-Z0-9]{9}\d$/i.test(dbSec.isin) || dbSec.isin.startsWith('SYN-');
    if (dbSec.id && isinValid && dbSec.name && dbSec.assetType) {
      existingValid++;
    } else {
      console.warn(`WARNING: Invalid existing security:`, dbSec);
    }
  }
  console.log(`Verified ${existingValid} / ${dbSecurities.length} existing securities have valid ID, ISIN, Name, and AssetType.`);

  // Verify New Securities
  console.log('\n--- AUDITING 295 NEW SECURITIES ---');
  const newSecurities = [];
  let newValid = 0;
  let guessedSectors = 0;

  for (const [isin, data] of isinMasterMap.entries()) {
    if (!dbIsinMap.has(isin)) {
      newSecurities.push(data);
      const isinValid = /^[A-Z]{2}[A-Z0-9]{9}\d$/i.test(isin) || isin.startsWith('SYN-');
      if (isinValid && data.securityName && data.sector && data.assetType) {
        newValid++;
      }
      if (data.sector === 'Other' || data.sector === 'Unknown') {
        guessedSectors++;
      }
    }
  }

  console.log(`Verified ${newValid} / ${newSecurities.length} new securities have valid ISIN, Name, Sector, and AssetType.`);
  console.log(`Securities with non-specific sector: ${guessedSectors}`);

  // Breakdown of new securities by asset type
  const newByAsset = {};
  for (const s of newSecurities) {
    newByAsset[s.assetType] = (newByAsset[s.assetType] || 0) + 1;
  }
  console.log('\nNew Securities by Asset Type:', newByAsset);

  // Breakdown of top sectors among new securities
  const sectorCounts = {};
  for (const s of newSecurities) {
    sectorCounts[s.sector] = (sectorCounts[s.sector] || 0) + 1;
  }
  const topSectors = Object.entries(sectorCounts).sort((a,b) => b[1] - a[1]).slice(0, 10);
  console.log('\nTop Sectors / Ratings for New Securities:', topSectors);

  // Save validation result JSON
  fs.writeFileSync(path.resolve(__dirname, '../data/backups/task24e_security_validation.json'), JSON.stringify({
    timestamp: new Date().toISOString(),
    totalUniqueIsins: isinMasterMap.size,
    existingCount: dbSecurities.length,
    newCount: newSecurities.length,
    newByAsset,
    topSectors,
    sampleExisting: dbSecurities.slice(0, 5),
    sampleNew: newSecurities.slice(0, 10)
  }, null, 2));

  console.log('\nSecurity validation JSON written to backend/data/backups/task24e_security_validation.json');
}

main()
  .catch(console.error)
  .finally(async () => {
    await prisma.$disconnect();
  });
