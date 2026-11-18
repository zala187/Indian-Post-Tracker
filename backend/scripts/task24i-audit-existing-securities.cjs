const fs = require('fs');
const path = require('path');
const xlsx = require('xlsx');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient({
  datasources: { db: { url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker_v2?schema=public' } }
});

const manifestPath = path.resolve(__dirname, '../data/backups/task24d_import_manifest.json');
const disclosuresDir = path.resolve(__dirname, '../data/verified-disclosures');

async function main() {
  console.log('=== TASK 24I: EXISTING SECURITY CONFLICT AUDIT (286 ISINs) ===');

  if (!fs.existsSync(manifestPath)) {
    throw new Error('Manifest file not found');
  }

  const manifestData = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  const schemes = manifestData.manifest;
  console.log(`Loaded ${schemes.length} schemes from verified manifest.`);

  // Load workbooks to extract the exact manifest/source names for all ISINs
  const wbBaroda = xlsx.readFile(path.join(disclosuresDir, '69_baroda_bnpparibas_2024_09.xls'));
  const wbNippon = xlsx.readFile(path.join(disclosuresDir, 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls'));

  // Collect all unique ISIN occurrences from the 55 schemes
  const manifestIsinInfo = new Map(); // isin -> { names: Set, amcs: Set, sheets: Set, sampleIndustry: '' }

  for (const s of schemes) {
    const isBaroda = s.amcCode === 'baroda-bnp-paribas-mf';
    const wb = isBaroda ? wbBaroda : wbNippon;
    const ws = wb.Sheets[s.sheet];
    if (!ws) continue;

    const rows = xlsx.utils.sheet_to_json(ws, { header: 1, defval: '' });

    if (isBaroda) {
      for (let rIdx = 0; rIdx < rows.length; rIdx++) {
        const r = rows[rIdx];
        if (!r || r.length < 3) continue;
        for (let c = 0; c < r.length; c++) {
          const val = String(r[c] || '').trim();
          if (/^IN[A-Z0-9]{9,10}$/.test(val) || val === 'SYN-CCIL-MARGIN') {
            const isin = val;
            const name = String(r[1] || '').trim();
            const ind = String(r[3] || r[4] || '').trim();
            if (!manifestIsinInfo.has(isin)) {
              manifestIsinInfo.set(isin, { names: new Set(), amcs: new Set(), sheets: new Set(), industry: ind });
            }
            if (name) manifestIsinInfo.get(isin).names.add(name);
            manifestIsinInfo.get(isin).amcs.add(s.amcCode);
            manifestIsinInfo.get(isin).sheets.add(s.sheet);
          }
        }
      }
    } else {
      // Nippon
      for (let rIdx = 0; rIdx < rows.length; rIdx++) {
        const r = rows[rIdx];
        if (!r || r.length < 4) continue;
        const val1 = String(r[1] || '').trim();
        if (/^IN[A-Z0-9]{9,10}$/.test(val1)) {
          const isin = val1;
          const name = String(r[2] || '').trim();
          const ind = String(r[3] || '').trim();
          if (!manifestIsinInfo.has(isin)) {
            manifestIsinInfo.set(isin, { names: new Set(), amcs: new Set(), sheets: new Set(), industry: ind });
          }
          if (name) manifestIsinInfo.get(isin).names.add(name);
          manifestIsinInfo.get(isin).amcs.add(s.amcCode);
          manifestIsinInfo.get(isin).sheets.add(s.sheet);
        }
      }
    }
  }

  console.log(`Total unique ISINs detected across 55 manifest schemes: ${manifestIsinInfo.size} (Expected: 581)`);

  // Query existing securities from mf_tracker_v2
  const allExistingSecurities = await prisma.security.findMany();
  console.log(`Total securities currently in mf_tracker_v2 database: ${allExistingSecurities.length}`);

  const existingMap = new Map();
  for (const s of allExistingSecurities) {
    existingMap.set(s.isin, s);
  }

  // Cross-reference manifest ISINs with existing database records
  const existingMatches = [];
  const newSecurities = [];

  for (const [isin, info] of manifestIsinInfo.entries()) {
    if (existingMap.has(isin)) {
      existingMatches.push({
        isin,
        existing: existingMap.get(isin),
        manifestNames: Array.from(info.names),
        amcs: Array.from(info.amcs),
        sheets: Array.from(info.sheets),
        industry: info.industry
      });
    } else {
      newSecurities.push({ isin, info });
    }
  }

  console.log(`Matching Existing ISINs: ${existingMatches.length} (Expected: 286)`);
  console.log(`New ISINs to be Created:  ${newSecurities.length} (Expected: 295)`);

  // Audit existing 286 for Asset-Type and Name conflicts
  const assetTypeMismatches = [];
  const nameVariations = [];

  for (const match of existingMatches) {
    const dbSec = match.existing;
    const dbAssetType = dbSec.assetType;
    const dbName = dbSec.name;

    // Detect asset type from manifest name / ISIN to verify if any mismatch exists
    let expectedAssetType = 'EQUITY';
    const sampleManifestName = match.manifestNames[0] || '';

    if (match.isin === 'SYN-CCIL-MARGIN' || sampleManifestName.toLowerCase().includes('ccil') || sampleManifestName.toLowerCase().includes('treps')) {
      expectedAssetType = 'CASH_EQUIVALENT';
    } else if (match.isin.startsWith('INF')) {
      expectedAssetType = 'MUTUAL_FUND_UNIT';
    } else if (
      /bonds?|ncd|debenture|g-sec|goi|government of india|treasury|t-bill|state development|sdl|\d+(\.\d+)?%/i.test(sampleManifestName) ||
      match.isin.startsWith('IN00') ||
      match.isin.startsWith('IN22') ||
      match.isin.startsWith('IN10') ||
      match.isin.startsWith('IN31') ||
      match.isin.startsWith('IN33') ||
      match.isin.startsWith('IN34') ||
      match.isin.startsWith('IN29') ||
      match.isin.startsWith('IN15') ||
      match.isin.startsWith('IN28')
    ) {
      expectedAssetType = 'DEBT';
    } else {
      expectedAssetType = 'EQUITY';
    }

    if (dbAssetType !== expectedAssetType) {
      assetTypeMismatches.push({
        isin: match.isin,
        dbId: dbSec.id,
        dbName: dbName,
        dbAssetType: dbAssetType,
        manifestName: sampleManifestName,
        expectedAssetType: expectedAssetType,
        amcs: match.amcs
      });
    }

    // Name comparison (exact vs normalized)
    const normDb = dbName.toLowerCase().replace(/[^a-z0-9]/g, '');
    const normManifest = sampleManifestName.toLowerCase().replace(/[^a-z0-9]/g, '');

    if (normDb !== normManifest && !normDb.includes(normManifest) && !normManifest.includes(normDb)) {
      nameVariations.push({
        isin: match.isin,
        dbId: dbSec.id,
        dbName: dbName,
        manifestNames: match.manifestNames,
        similarity: 'Significant Difference'
      });
    }
  }

  console.log(`\n=== Asset Type Conflict Summary ===`);
  console.log(`Total Asset Type Mismatches: ${assetTypeMismatches.length}`);
  if (assetTypeMismatches.length > 0) {
    console.log('Mismatches:', JSON.stringify(assetTypeMismatches, null, 2));
  } else {
    console.log('ALL 286 EXISTING SECURITIES MATCH THEIR EXPECTED ASSET TYPES (0 MISMATCHES)!');
  }

  console.log(`\n=== Name Variation Summary ===`);
  console.log(`Significant Name Variations: ${nameVariations.length}`);
  if (nameVariations.length > 0) {
    console.log('Sample variations (first 5):', nameVariations.slice(0, 5));
  }

  // Save audit data to backup
  const outPath = path.resolve(__dirname, '../data/backups/task24i_existing_286_security_audit.json');
  fs.writeFileSync(outPath, JSON.stringify({
    totalAudited: existingMatches.length,
    assetTypeMismatchCount: assetTypeMismatches.length,
    assetTypeMismatches,
    nameVariationCount: nameVariations.length,
    nameVariations,
    matches: existingMatches.map(m => ({
      isin: m.isin,
      dbId: m.existing.id,
      dbName: m.existing.name,
      dbAssetType: m.existing.assetType,
      manifestNames: m.manifestNames
    }))
  }, null, 2), 'utf8');
  console.log(`Saved detailed audit to: ${outPath}`);

  await prisma.$disconnect();
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
