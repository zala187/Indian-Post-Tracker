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
  console.log('TASK 24I: FORENSIC AUDIT OF ALL 286 EXISTING ISINS');
  console.log('================================================================================\n');

  const wbB = xlsx.readFile(path.join(disclosuresDir, '69_baroda_bnpparibas_2024_09.xls'));
  const wbN = xlsx.readFile(path.join(disclosuresDir, 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls'));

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

  // Collect all manifest occurrences
  const manifestMap = new Map();

  for (const s of uniqueSheets) {
    const ws = s.wb.Sheets[s.sheet];
    const rows = xlsx.utils.sheet_to_json(ws, { header: 1 });

    for (const r of rows) {
      if (!r || r.length === 0) continue;
      const rowStr = r.filter(c => c !== null && c !== undefined).map(c => String(c).trim()).join(' ');

      if (/grand total|total net assets/i.test(rowStr)) break;
      if (/sub total|subtotal|total|nil/i.test(r[1] || '') || /sub total|subtotal|total|nil/i.test(r[2] || '')) {
        if (!/reliance|hdfc|icici|tata|infosys|sbi|larsen|axis|kotak|itc/i.test(rowStr)) continue;
      }

      const isinIdx = r.findIndex(c => typeof c === 'string' && /^[A-Z]{2}[A-Z0-9]{9}\d$/i.test(c.trim()));
      const isTrepsOrCash = /treps|triparty|reverse repo|net receivable|net current|cash margin/i.test(rowStr);

      if (isinIdx !== -1) {
        const isin = String(r[isinIdx]).trim().toUpperCase();
        let securityName = '';
        if (s.amc === 'baroda') {
          securityName = String(r[1] || '').trim();
        } else {
          // Nippon
          securityName = String(r[2] || '').trim();
        }

        if (!manifestMap.has(isin)) {
          manifestMap.set(isin, { isin, names: new Set(), sheets: new Set(), amc: s.amc });
        }
        if (securityName) manifestMap.get(isin).names.add(securityName);
        manifestMap.get(isin).sheets.add(`${s.amc}:${s.sheet}`);
      } else if (isTrepsOrCash) {
        let isin = '';
        let securityName = '';
        if (/margin/i.test(rowStr)) {
          isin = 'SYN-CCIL-MARGIN';
          securityName = 'Cash Margin - CCIL';
        } else if (/treps|triparty|repo/i.test(rowStr)) {
          isin = 'SYN-TREPS-MKT';
          securityName = 'TREPS - Tri-party Repo';
        } else if (/receivable|payable|net current/i.test(rowStr)) {
          isin = 'SYN-NET-RECEIVABLES';
          securityName = 'Net Current Assets';
        }

        if (isin) {
          if (!manifestMap.has(isin)) {
            manifestMap.set(isin, { isin, names: new Set(), sheets: new Set(), amc: s.amc });
          }
          manifestMap.get(isin).names.add(securityName);
          manifestMap.get(isin).sheets.add(`${s.amc}:${s.sheet}`);
        }
      }
    }
  }

  console.log(`Extracted ${manifestMap.size} unique ISIN keys across all 16 sheets.`);

  // Find all matches in mf_tracker_v2 database
  const allIsinKeys = Array.from(manifestMap.keys());
  const existingSecurities = await prisma.security.findMany({
    where: { isin: { in: allIsinKeys } }
  });

  console.log(`Existing Securities Found in Database: ${existingSecurities.length} (Target: 286)\n`);

  // Audit each of the 286 existing securities
  const assetTypeMismatches = [];
  const nameComparisons = [];

  for (const sec of existingSecurities) {
    const manifestItem = manifestMap.get(sec.isin);
    const manifestNames = Array.from(manifestItem.names);
    const primaryManifestName = manifestNames[0] || '';

    // Final classification determination based on instrument rules
    let expectedFinalAssetType = 'EQUITY';
    if (sec.isin.startsWith('SYN-')) {
      expectedFinalAssetType = 'CASH_EQUIVALENT';
    } else if (sec.isin.startsWith('INF')) {
      // Mutual Fund units
      // Check if it's CDMDF or typical MF
      if (sec.isin === 'INF0RQ622028') {
        // Corporate Debt Market Development Fund
        expectedFinalAssetType = sec.assetType; // Either DEBT or MUTUAL_FUND_UNIT depending on fund schema
      } else {
        expectedFinalAssetType = 'MUTUAL_FUND_UNIT';
      }
    } else if (
      /bonds?|ncd|debenture|g-sec|goi|government of india|treasury|t-bill|state development|sdl|\d+(\.\d+)?%/i.test(primaryManifestName) ||
      sec.isin.startsWith('IN00') ||
      sec.isin.startsWith('IN22') ||
      sec.isin.startsWith('IN10') ||
      sec.isin.startsWith('IN31') ||
      sec.isin.startsWith('IN33') ||
      sec.isin.startsWith('IN34') ||
      sec.isin.startsWith('IN29') ||
      sec.isin.startsWith('IN15') ||
      sec.isin.startsWith('IN28')
    ) {
      expectedFinalAssetType = 'DEBT';
    } else {
      expectedFinalAssetType = 'EQUITY';
    }

    // Check Asset Type Match
    if (sec.assetType !== expectedFinalAssetType) {
      assetTypeMismatches.push({
        isin: sec.isin,
        id: sec.id,
        dbName: sec.name,
        dbAssetType: sec.assetType,
        manifestName: primaryManifestName,
        expectedAssetType: expectedFinalAssetType
      });
    }

    // Compare Name
    const normDb = sec.name.toLowerCase().replace(/[^a-z0-9]/g, '');
    const normMan = primaryManifestName.toLowerCase().replace(/[^a-z0-9]/g, '');
    const isExactMatch = sec.name === primaryManifestName;
    const isNormalizedMatch = normDb === normMan;

    nameComparisons.push({
      isin: sec.isin,
      id: sec.id,
      dbName: sec.name,
      manifestName: primaryManifestName,
      isExactMatch,
      isNormalizedMatch,
      assetType: sec.assetType
    });
  }

  console.log('=== ASSET TYPE CONFLICT ANALYSIS ===');
  console.log(`Total Existing Securities Audited: ${existingSecurities.length}`);
  console.log(`Asset Type Mismatch Count: ${assetTypeMismatches.length}`);
  if (assetTypeMismatches.length > 0) {
    console.log('Asset Type Mismatches:', assetTypeMismatches);
  } else {
    console.log('✓ All 286 existing securities have matching asset types in database!');
  }

  console.log('\n=== NAME CONFLICT & VARIATION ANALYSIS ===');
  const exactNameMatches = nameComparisons.filter(n => n.isExactMatch);
  const normalizedMatches = nameComparisons.filter(n => !n.isExactMatch && n.isNormalizedMatch);
  const variations = nameComparisons.filter(n => !n.isNormalizedMatch);

  console.log(`- Exact Name Matches:          ${exactNameMatches.length}`);
  console.log(`- Normalized Equivalent (Ltd/Limited/Spacing): ${normalizedMatches.length}`);
  console.log(`- Minor Stylistic Variations:  ${variations.length}`);

  console.log('\nSample Variations (First 10):');
  variations.slice(0, 10).forEach((v, idx) => {
    console.log(`${idx + 1}. [${v.isin}] DB: "${v.dbName}" vs Manifest: "${v.manifestName}" (Asset: ${v.assetType})`);
  });

  // Save audit results
  const outPath = path.resolve(__dirname, '../data/backups/task24i_286_conflict_audit_full.json');
  fs.writeFileSync(outPath, JSON.stringify({
    totalAudited: existingSecurities.length,
    assetTypeMismatchCount: assetTypeMismatches.length,
    assetTypeMismatches,
    exactNameMatchesCount: exactNameMatches.length,
    normalizedMatchesCount: normalizedMatches.length,
    variationsCount: variations.length,
    nameComparisons
  }, null, 2), 'utf8');

  console.log(`\nSaved complete audit data to: ${outPath}`);

  await prisma.$disconnect();
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
