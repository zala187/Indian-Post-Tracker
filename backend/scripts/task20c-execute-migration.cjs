const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const { PrismaClient } = require('../node_modules/@prisma/client');

const prisma = new PrismaClient({
  datasources: {
    db: { url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker_v2?schema=public' }
  }
});

const backupDir = path.resolve(__dirname, '../data/backups');

async function main() {
  console.log('================================================================================');
  console.log('TASK 20C: DATABASE MIGRATION & EXACT AUM PRECISION PRESERVATION');
  console.log('================================================================================\n');

  // STEP 1: PRE-MIGRATION COLUMN INSPECTION & SCHEME 122639 AUDIT
  console.log('--- STEP 1: PRE-MIGRATION COLUMN AUDIT ---');
  const columnInfoBefore = await prisma.$queryRaw`
    SELECT column_name, data_type, numeric_precision, numeric_scale
    FROM information_schema.columns
    WHERE table_name = 'mutual_funds' AND column_name = 'aum_crores';
  `;
  console.log('Current Column Definition in PostgreSQL:');
  console.log(columnInfoBefore);

  const fund122639Before = await prisma.mutualFund.findUnique({
    where: { schemeCode: '122639' },
    select: { id: true, schemeCode: true, schemeName: true, aumCrores: true }
  });
  console.log('Scheme 122639 Before Migration:', fund122639Before);

  const allVerifiedFundsBefore = await prisma.mutualFund.findMany({
    where: { portfolioStatus: 'PORTFOLIO_VERIFIED' },
    select: { id: true, schemeCode: true, schemeName: true, aumCrores: true },
    orderBy: { schemeCode: 'asc' }
  });
  console.log(`Found ${allVerifiedFundsBefore.length} verified funds before migration.`);
  const preSum = allVerifiedFundsBefore.reduce((acc, f) => acc + Number(f.aumCrores || 0), 0);
  console.log(`Pre-migration aggregate verified AUM: ₹${preSum.toFixed(4)} Cr`);

  // STEP 2: CREATE RESTORABLE BACKUPS (JSON + SQL)
  console.log('\n--- STEP 2: CREATING RESTORABLE PRE-MIGRATION BACKUPS ---');
  if (!fs.existsSync(backupDir)) {
    fs.mkdirSync(backupDir, { recursive: true });
  }

  const jsonBackupPath = path.join(backupDir, 'task20c_pre_migration_backup.json');
  console.log(`Writing JSON snapshot to: ${jsonBackupPath}...`);
  const fullSnapshot = await prisma.mutualFund.findMany({
    where: { portfolioStatus: 'PORTFOLIO_VERIFIED' },
    include: {
      holdings: { include: { security: true } },
      syncLogs: true,
      amc: true
    }
  });
  fs.writeFileSync(jsonBackupPath, JSON.stringify(fullSnapshot, null, 2));
  console.log(`JSON Backup completed (${fs.statSync(jsonBackupPath).size.toLocaleString()} bytes).`);

  const sqlBackupPath = path.join(backupDir, 'task20c_pre_migration_backup.sql');
  console.log(`Writing SQL dump to: ${sqlBackupPath}...`);
  try {
    execSync(`"C:\\Program Files\\PostgreSQL\\18\\bin\\pg_dump.exe" -U postgres -h localhost -p 5432 -d mf_tracker_v2 -f "${sqlBackupPath}"`, {
      env: { ...process.env, PGPASSWORD: '<admin_password>' }
    });
    console.log(`SQL Dump completed (${fs.statSync(sqlBackupPath).size.toLocaleString()} bytes).`);
  } catch (err) {
    console.warn('pg_dump note:', err.message);
  }

  // STEP 3: ALTER TABLE mutual_funds ALTER COLUMN aum_crores TYPE DECIMAL(18,4)
  console.log('\n--- STEP 3: EXECUTING POSTGRESQL COLUMN ALTERATION ---');
  await prisma.$executeRawUnsafe(`ALTER TABLE mutual_funds ALTER COLUMN aum_crores TYPE DECIMAL(18,4);`);
  console.log('ALTER TABLE executed successfully.');

  const columnInfoAfter = await prisma.$queryRaw`
    SELECT column_name, data_type, numeric_precision, numeric_scale
    FROM information_schema.columns
    WHERE table_name = 'mutual_funds' AND column_name = 'aum_crores';
  `;
  console.log('Post-Migration Column Definition in PostgreSQL:');
  console.log(columnInfoAfter);

  // STEP 4: UPDATE SCHEME 122639 TO EXACT VALUE 145070.4975
  console.log('\n--- STEP 4: UPDATING SCHEME 122639 TO EXACT OFFICIAL VALUE (145070.4975) ---');
  await prisma.$executeRawUnsafe(`UPDATE mutual_funds SET aum_crores = 145070.4975 WHERE scheme_code = '122639';`);
  console.log('UPDATE executed successfully.');

  const fund122639After = await prisma.mutualFund.findUnique({
    where: { schemeCode: '122639' },
    select: { id: true, schemeCode: true, schemeName: true, aumCrores: true }
  });
  console.log('Scheme 122639 After Update:');
  console.log(`  Raw aumCrores: ${fund122639After.aumCrores}`);
  console.log(`  String value: ${fund122639After.aumCrores.toString()}`);
  console.log(`  Number value: ${Number(fund122639After.aumCrores)}`);

  // STEP 5: VERIFY ALL OTHER 29 VERIFIED SCHEMES
  console.log('\n--- STEP 5: VERIFYING ALL 30 SCHEMES & OTHER 29 STABILITY ---');
  const allVerifiedFundsAfter = await prisma.mutualFund.findMany({
    where: { portfolioStatus: 'PORTFOLIO_VERIFIED' },
    select: { id: true, schemeCode: true, schemeName: true, aumCrores: true },
    orderBy: { schemeCode: 'asc' }
  });

  let otherUnchangedCount = 0;
  const changes = [];

  for (const fundAfter of allVerifiedFundsAfter) {
    const fundB = allVerifiedFundsBefore.find(f => f.schemeCode === fundAfter.schemeCode);
    if (!fundB) {
      changes.push({ schemeCode: fundAfter.schemeCode, issue: 'New fund appeared!' });
      continue;
    }
    const valBefore = Number(fundB.aumCrores);
    const valAfter = Number(fundAfter.aumCrores);

    if (fundAfter.schemeCode === '122639') {
      console.log(`Target Scheme 122639: ${valBefore} -> ${valAfter} (Expected: 145070.50 -> 145070.4975)`);
      if (Math.abs(valAfter - 145070.4975) > 0.00001) {
        throw new Error(`Scheme 122639 value mismatch! Expected 145070.4975, got ${valAfter}`);
      }
    } else {
      if (Math.abs(valBefore - valAfter) > 0.00001) {
        changes.push({ schemeCode: fundAfter.schemeCode, before: valBefore, after: valAfter });
      } else {
        otherUnchangedCount++;
      }
    }
  }

  console.log(`Other verified schemes checked: ${otherUnchangedCount}/29 UNCHANGED.`);
  if (changes.length > 0) {
    console.error('UNEXPECTED CHANGES DETECTED:', changes);
    throw new Error('Some of the other 29 schemes changed unexpectedly!');
  }

  // STEP 6: VERIFY OVERALL SYSTEM INTEGRITY
  console.log('\n--- STEP 6: VERIFYING OVERALL MASTER INTEGRITY ---');
  const totalFunds = await prisma.mutualFund.count();
  const verifiedCount = await prisma.mutualFund.count({ where: { portfolioStatus: 'PORTFOLIO_VERIFIED' } });
  const unavailableCount = await prisma.mutualFund.count({ where: { portfolioStatus: 'PORTFOLIO_UNAVAILABLE' } });
  const totalHoldings = await prisma.fundHolding.count();
  const totalSecurities = await prisma.security.count();
  const totalSyncLogs = await prisma.batchSyncLog.count();

  console.log(`Total mutual_funds: ${totalFunds} (Expected: 14,430)`);
  console.log(`Verified schemes: ${verifiedCount} (Expected: 30)`);
  console.log(`Unavailable schemes: ${unavailableCount} (Expected: 14,400)`);
  console.log(`Total holdings: ${totalHoldings} (Expected: 2,109)`);
  console.log(`Total securities: ${totalSecurities} (Expected: 703)`);
  console.log(`Total sync logs: ${totalSyncLogs} (Expected: 57)`);

  // STEP 7: RECALCULATE AGGREGATE AUM
  console.log('\n--- STEP 7: RECALCULATING AGGREGATE AUM ---');
  const postSum = allVerifiedFundsAfter.reduce((acc, f) => acc + Number(f.aumCrores || 0), 0);
  console.log(`Post-migration Aggregate Verified AUM: ₹${postSum.toFixed(4)} Cr`);
  console.log(`Comparison to exact official workbook sum (₹7,39,590.7175 Cr):`);
  const diff = postSum - 739590.7175;
  console.log(`Difference: ₹${diff.toFixed(6)} Cr`);

  // Save audit data to JSON for the report
  const auditResult = {
    columnInfoBefore,
    columnInfoAfter,
    fund122639Before,
    fund122639After: {
      ...fund122639After,
      aumCrores: fund122639After.aumCrores.toString()
    },
    preMigrationAggregateAum: preSum,
    postMigrationAggregateAum: postSum,
    officialWorkbookAggregateAum: 739590.7175,
    aggregateDifference: diff,
    otherUnchangedCount,
    totalFunds,
    verifiedCount,
    unavailableCount,
    totalHoldings,
    totalSecurities,
    totalSyncLogs,
    allFunds: allVerifiedFundsAfter.map(f => ({
      schemeCode: f.schemeCode,
      schemeName: f.schemeName,
      aumCrores: f.aumCrores.toString()
    }))
  };

  fs.writeFileSync(
    path.join(__dirname, 'task20c_migration_audit.json'),
    JSON.stringify(auditResult, null, 2)
  );
  console.log('Saved audit results to task20c_migration_audit.json');

  await prisma.$disconnect();
}

main().catch(err => {
  console.error('Migration failed:', err);
  process.exit(1);
});
