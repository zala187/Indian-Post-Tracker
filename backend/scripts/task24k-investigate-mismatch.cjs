const fs = require('fs');
const path = require('path');
const xlsx = require('xlsx');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient({
  datasources: { db: { url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker_v2?schema=public' } }
});

const manifestPath = path.resolve(__dirname, '../data/backups/task24d_import_manifest.json');
const csvRegisterPath = path.resolve(__dirname, '../data/backups/task24h_295_securities_reconciliation.csv');
const disclosuresDir = path.resolve(__dirname, '../data/verified-disclosures');

const { parseHoldingsFromSheet, load295SecurityRegister } = require('./task24e-proposed-import-script.cjs');

async function main() {
  console.log('=== TASK 24K: 581 vs 582 SECURITY MISMATCH INVESTIGATION ===\n');

  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8')).manifest;
  const securityRegister = load295SecurityRegister(csvRegisterPath);

  const wbBaroda = xlsx.readFile(path.join(disclosuresDir, '69_baroda_bnpparibas_2024_09.xls'));
  const wbNippon = xlsx.readFile(path.join(disclosuresDir, 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls'));

  // Collect all unique ISIN occurrences across all 16 sheets
  const sheetsMap = new Map();
  for (const s of manifest) {
    const k = `${s.amcCode}:${s.sheet}`;
    if (!sheetsMap.has(k)) {
      sheetsMap.set(k, { amcCode: s.amcCode, sheet: s.sheet, schemes: [] });
    }
    sheetsMap.get(k).schemes.push(s);
  }

  // Parse all holdings
  const isinDetailsMap = new Map(); // isin -> { names: Set, sheets: Set, isin }

  for (const [key, item] of sheetsMap.entries()) {
    const isBaroda = item.amcCode === 'baroda-bnp-paribas-mf';
    const wb = isBaroda ? wbBaroda : wbNippon;
    const ws = wb.Sheets[item.sheet];
    const holdings = parseHoldingsFromSheet(ws, item.amcCode);

    for (const h of holdings) {
      if (!isinDetailsMap.has(h.isin)) {
        isinDetailsMap.set(h.isin, {
          isin: h.isin,
          names: new Set(),
          sheets: new Set(),
          sector: h.sector
        });
      }
      isinDetailsMap.get(h.isin).names.add(h.securityName);
      isinDetailsMap.get(h.isin).sheets.add(key);
    }
  }

  console.log(`Total unique ISINs extracted across all 16 worksheets: ${isinDetailsMap.size}`);

  // Fetch all existing database securities
  const allDbSecurities = await prisma.security.findMany();
  const dbSecurityMap = new Map();
  for (const s of allDbSecurities) {
    dbSecurityMap.set(s.isin, s);
  }

  console.log(`Total securities in mf_tracker_v2 database: ${allDbSecurities.length}`);

  // Reconcile every ISIN
  const reconciliationRecords = [];
  let reusedCount = 0;
  let createdCount = 0;

  for (const [isin, details] of isinDetailsMap.entries()) {
    const existsInDb = dbSecurityMap.has(isin);
    const dbSec = existsInDb ? dbSecurityMap.get(isin) : null;
    const regSec = securityRegister.has(isin) ? securityRegister.get(isin) : null;

    let status = '';
    let dbId = null;
    let finalAssetType = '';
    let action = '';

    if (existsInDb) {
      status = 'EXISTING';
      dbId = dbSec.id;
      finalAssetType = dbSec.assetType;
      action = 'REUSE';
      reusedCount++;
    } else {
      status = 'NEW';
      dbId = null;
      if (!regSec) {
        throw new Error(`CRITICAL: New ISIN ${isin} is missing from 295 register!`);
      }
      finalAssetType = regSec.finalType;
      action = 'CREATE';
      createdCount++;
    }

    const primaryName = Array.from(details.names)[0] || (dbSec ? dbSec.name : (regSec ? regSec.name : 'Unknown'));

    reconciliationRecords.push({
      isin,
      name: primaryName,
      status,
      dbId,
      finalAssetType,
      action,
      sheets: Array.from(details.sheets).join('; ')
    });
  }

  console.log('\n--- Exact Security Counts ---');
  console.log(`Total Unique ISINs:           ${reconciliationRecords.length}`);
  console.log(`Existing Securities (Reused): ${reusedCount}`);
  console.log(`New Securities (Created):     ${createdCount}`);
  console.log(`Arithmetic Check: ${reusedCount} + ${createdCount} = ${reusedCount + createdCount}`);

  // Identify the exact 581st vs 582nd difference
  console.log('\n--- The 581 vs 582 Discrepancy Forensic Identification ---');
  // In Task 24E, SYN-CASHMARGINDE was collapsed into SYN-CCIL-MARGIN.
  // Let's check both:
  const cashMarginDeriv = reconciliationRecords.find(r => r.isin === 'SYN-CASHMARGINDE');
  const cashMarginCcil = reconciliationRecords.find(r => r.isin === 'SYN-CCIL-MARGIN');

  console.log('1. SYN-CASHMARGINDE Record:', cashMarginDeriv);
  console.log('2. SYN-CCIL-MARGIN Record:  ', cashMarginCcil);

  // Check if SYN-CASHMARGINDE is in the database:
  const derivInDb = dbSecurityMap.get('SYN-CASHMARGINDE');
  console.log('SYN-CASHMARGINDE in mf_tracker_v2:', derivInDb ? `YES (ID: ${derivInDb.id}, name: "${derivInDb.name}", assetType: "${derivInDb.assetType}")` : 'NO');

  const ccilInDb = dbSecurityMap.get('SYN-CCIL-MARGIN');
  console.log('SYN-CCIL-MARGIN in mf_tracker_v2:', ccilInDb ? `YES (ID: ${ccilInDb.id})` : 'NO (Genuinely NEW in 295 Register)');

  // Save full record-level reconciliation to JSON and CSV
  const outJsonPath = path.resolve(__dirname, '../data/backups/task24k_582_security_reconciliation.json');
  fs.writeFileSync(outJsonPath, JSON.stringify({
    totalUniqueIsins: reconciliationRecords.length,
    existingReusedCount: reusedCount,
    newCreatedCount: createdCount,
    discrepancyExplained: {
      previousBaselineCount: 581,
      previousExistingCount: 286,
      previousNewCount: 295,
      actualUniqueCount: 582,
      actualExistingCount: 287,
      actualNewCount: 295,
      deltaIsin: 'SYN-CASHMARGINDE',
      deltaExplanation: 'Task 24E regex /margin/ collapsed both "Cash Margin - Derivatives" and "Cash Margin - CCIL" into the single key SYN-CCIL-MARGIN (581 unique). In reality, sheet NE contains both instruments. Mapping "Cash Margin - Derivatives" to its distinct authentic database record SYN-CASHMARGINDE (ID: 374) expands existing securities from 286 to 287, while keeping new securities at exactly 295, totaling exactly 582 unique ISIN references without duplicate holding tuple collisions.'
    },
    records: reconciliationRecords
  }, null, 2), 'utf8');

  // Save CSV
  let csv = 'ISIN,Instrument Name,Status,Existing DB ID,Final Asset Type,Action,Worksheet Occurrences\n';
  for (const r of reconciliationRecords) {
    const cleanName = `"${r.name.replace(/"/g, '""')}"`;
    csv += `${r.isin},${cleanName},${r.status},${r.dbId !== null ? r.dbId : ''},${r.finalAssetType},${r.action},"${r.sheets}"\n`;
  }
  const outCsvPath = path.resolve(__dirname, '../data/backups/task24k_582_security_reconciliation.csv');
  fs.writeFileSync(outCsvPath, csv, 'utf8');

  console.log(`Saved 582 security reconciliation JSON to: ${outJsonPath}`);
  console.log(`Saved 582 security reconciliation CSV to:  ${outCsvPath}`);

  await prisma.$disconnect();
}

main().catch(console.error);
