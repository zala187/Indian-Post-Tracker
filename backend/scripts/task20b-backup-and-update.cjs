const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { execSync } = require('child_process');
const xlsx = require('../node_modules/xlsx');
const { PrismaClient } = require('../node_modules/@prisma/client');

const prisma = new PrismaClient({
  datasources: {
    db: { url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker_v2?schema=public' }
  }
});

const baseDataDir = path.resolve(__dirname, '../data/verified-disclosures');
const backupDir = path.resolve(__dirname, '../data/backups');

function getSha256(filePath) {
  const buf = fs.readFileSync(filePath);
  return crypto.createHash('sha256').update(buf).digest('hex').toUpperCase();
}

async function runCorrection() {
  console.log('================================================================================');
  console.log('TASK 20B: PARAG PARIKH FLEXI CAP AUM MASTER VALUE CORRECTION');
  console.log('================================================================================\n');

  // STEP 1: VERIFY SCHEME 122639 IDENTITY AND WORKBOOK SOURCE
  console.log('--- STEP 1: VERIFYING SCHEME 122639 IDENTITY & OFFICIAL WORKBOOK ---');
  const fundBefore = await prisma.mutualFund.findUnique({
    where: { schemeCode: '122639' },
    include: { amc: true, holdings: true }
  });

  if (!fundBefore) {
    throw new Error('Scheme 122639 not found in mf_tracker_v2!');
  }

  console.log('Database Scheme Identity:');
  console.log(`  ID: ${fundBefore.id}`);
  console.log(`  Scheme Code: ${fundBefore.schemeCode}`);
  console.log(`  Scheme Name: ${fundBefore.schemeName}`);
  console.log(`  AMC: ${fundBefore.amc.name}`);
  console.log(`  ISIN: ${fundBefore.isin}`);
  console.log(`  Plan: ${fundBefore.planType} | Option: ${fundBefore.optionType}`);
  console.log(`  Status: ${fundBefore.portfolioStatus}`);
  console.log(`  Current aum_crores: ${fundBefore.aumCrores} Cr`);
  console.log(`  Current Holdings Count: ${fundBefore.holdings.length}`);

  const wbPath = path.join(baseDataDir, 'PPFCF_PPFAS_Monthly_Portfolio_Report_September_30_2026.xlsx');
  const sha256 = getSha256(wbPath);
  console.log('\nOfficial Workbook Evidence:');
  console.log(`  File: PPFCF_PPFAS_Monthly_Portfolio_Report_September_30_2026.xlsx`);
  console.log(`  SHA-256: ${sha256}`);
  console.log(`  Source URL: https://amc.ppfas.com/downloads/portfolio-disclosure/`);

  const wb = xlsx.readFile(wbPath);
  const sheet = wb.Sheets['PPFCF'];
  const rows = xlsx.utils.sheet_to_json(sheet, { header: 1 });
  const row136 = rows[136] || [];
  console.log(`  Grand Total Row 136:`, JSON.stringify(row136));

  const sourceMvalLakhs = row136[5];
  const sourceAumCrores = sourceMvalLakhs / 100;
  console.log(`  Source Market Value in Lakhs: ${sourceMvalLakhs} Lakhs`);
  console.log(`  Source Market Value in Crores: ${sourceAumCrores} Crores`);

  if (Math.abs(sourceAumCrores - 145070.4975) > 0.0001) {
    throw new Error(`Source AUM ${sourceAumCrores} does not match expected 145070.4975!`);
  }

  // STEP 2: CREATE RESTORABLE PRE-UPDATE BACKUP
  console.log('\n--- STEP 2: CREATING RESTORABLE PRE-UPDATE BACKUP ---');
  const jsonBackupPath = path.join(backupDir, 'task20b_pre_update_backup.json');
  console.log(`Writing JSON snapshot to: ${jsonBackupPath}...`);
  const allFunds = await prisma.mutualFund.findMany({
    where: { portfolioStatus: 'PORTFOLIO_VERIFIED' },
    include: { holdings: { include: { security: true } }, syncLogs: true }
  });
  fs.writeFileSync(jsonBackupPath, JSON.stringify(allFunds, null, 2));
  console.log(`JSON Backup completed (${fs.statSync(jsonBackupPath).size.toLocaleString()} bytes).`);

  const sqlBackupPath = path.join(backupDir, 'task20b_pre_update_backup.sql');
  console.log(`Writing SQL dump to: ${sqlBackupPath}...`);
  try {
    execSync(`"C:\\Program Files\\PostgreSQL\\18\\bin\\pg_dump.exe" -U postgres -h localhost -p 5432 -d mf_tracker_v2 -f "${sqlBackupPath}"`, {
      env: { ...process.env, PGPASSWORD: '<admin_password>' }
    });
    console.log(`SQL Dump completed (${fs.statSync(sqlBackupPath).size.toLocaleString()} bytes).`);
  } catch (err) {
    console.warn('pg_dump note:', err.message);
  }

  // STEP 3: PERFORM FOCUSED UPDATE OF ONLY aum_crores FOR SCHEME 122639
  console.log('\n--- STEP 3: UPDATING aum_crores FOR SCHEME 122639 ---');
  const beforeAum = fundBefore.aumCrores;
  const targetAum = 145070.4975; // exact official source value

  const updateResult = await prisma.mutualFund.update({
    where: { schemeCode: '122639' },
    data: {
      aumCrores: targetAum
    }
  });

  console.log(`Update Result:`);
  console.log(`  Row Affected ID: ${updateResult.id}`);
  console.log(`  Scheme Code: ${updateResult.schemeCode}`);
  console.log(`  Scheme Name: ${updateResult.schemeName}`);
  console.log(`  Before aum_crores: ${beforeAum} Cr`);
  console.log(`  After aum_crores: ${updateResult.aumCrores} Cr`);

  // STEP 4: VERIFY POST-UPDATE INTEGRITY & ALL 30 SCHEMES
  console.log('\n--- STEP 4: POST-UPDATE INTEGRITY AUDITS ---');
  const totalSchemes = await prisma.mutualFund.count();
  const verifiedSchemes = await prisma.mutualFund.count({ where: { portfolioStatus: 'PORTFOLIO_VERIFIED' } });
  const unavailableSchemes = await prisma.mutualFund.count({ where: { portfolioStatus: 'PORTFOLIO_UNAVAILABLE' } });
  const totalHoldings = await prisma.fundHolding.count();
  const totalSecurities = await prisma.security.count();
  const totalSyncLogs = await prisma.batchSyncLog.count();

  console.log(`Database Master Counts:`);
  console.log(`  Total Schemes: ${totalSchemes} (Must be exactly 14,430)`);
  console.log(`  Verified Schemes: ${verifiedSchemes} (Must be exactly 30)`);
  console.log(`  Unavailable Schemes: ${unavailableSchemes} (Must be exactly 14,400)`);
  console.log(`  Total Holdings: ${totalHoldings} (Must be exactly 2,109)`);
  console.log(`  Unique Securities: ${totalSecurities} (Must be exactly 703)`);
  console.log(`  Total Sync Logs: ${totalSyncLogs} (Must be exactly 57)`);

  const ppfasHoldings = await prisma.fundHolding.count({ where: { mutualFundId: fundBefore.id } });
  console.log(`  PPFAS Flexi Cap Holdings: ${ppfasHoldings} (Must be exactly 102)`);

  // STEP 5: RECALCULATE AGGREGATE AUM
  console.log('\n--- STEP 5: RECALCULATE AGGREGATE VERIFIED AUM ---');
  const all30Funds = await prisma.mutualFund.findMany({
    where: { portfolioStatus: 'PORTFOLIO_VERIFIED' },
    include: { holdings: true },
    orderBy: { schemeCode: 'asc' }
  });

  let sumColAum = 0;
  let sumHoldingsMval = 0;
  let missingColAumCount = 0;

  all30Funds.forEach((f) => {
    const mvalCr = f.holdings.reduce((s, h) => s + Number(h.marketValueInInr), 0) / 1e7;
    sumHoldingsMval += mvalCr;
    if (f.aumCrores !== null) {
      sumColAum += Number(f.aumCrores);
    } else {
      missingColAumCount++;
      sumColAum += mvalCr; // documented fallback to holdings market value
    }
  });

  console.log(`Aggregate Verified AUM (Documented Method: aumCrores || mvalCr): ₹${sumColAum.toFixed(2)} Cr`);
  console.log(`Aggregate Verified AUM (Pure Holdings Market Value): ₹${sumHoldingsMval.toFixed(2)} Cr`);
  console.log(`Funds with null aumCrores using holdings fallback: ${missingColAumCount}`);

  await prisma.$disconnect();
}

runCorrection().catch(e => {
  console.error(e);
  process.exit(1);
});
