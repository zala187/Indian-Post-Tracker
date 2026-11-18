const path = require('path');
const { PrismaClient } = require(path.resolve(__dirname, '../backend/node_modules/@prisma/client'));

async function safeMigrate() {
  console.log('=== STARTING SAFE DATABASE MIGRATION TO mf_tracker ===');
  
  // Connect to postgres default maintenance database
  const maintenanceClient = new PrismaClient({
    datasources: { db: { url: 'postgresql://postgres:<admin_password>@localhost:5432/postgres?schema=public' } }
  });

  try {
    // 1. Terminate other connections to mf_tracker and mf_tracker_v2
    console.log('[Step 1] Terminating active connections to mf_tracker and mf_tracker_v2...');
    await maintenanceClient.$queryRawUnsafe(`
      SELECT pg_terminate_backend(pid)
      FROM pg_stat_activity
      WHERE datname IN ('mf_tracker', 'mf_tracker_v2')
        AND pid <> pg_backend_pid();
    `);
    console.log('Connections terminated.');

    // 2. Check if mf_tracker_legacy_archive already exists
    const dbs = await maintenanceClient.$queryRawUnsafe(`
      SELECT datname FROM pg_database WHERE datname IN ('mf_tracker', 'mf_tracker_v2', 'mf_tracker_legacy_archive');
    `);
    const dbNames = dbs.map(d => d.datname);
    console.log('Existing target databases:', dbNames);

    if (dbNames.includes('mf_tracker_legacy_archive')) {
      console.log('Notice: mf_tracker_legacy_archive already exists. Will use timestamped archive.');
    }

    const archiveName = dbNames.includes('mf_tracker_legacy_archive') 
      ? `mf_tracker_legacy_archive_${Date.now()}` 
      : 'mf_tracker_legacy_archive';

    // 3. Rename mf_tracker to archiveName (NEVER dropping or deleting)
    console.log(`[Step 2] Renaming existing mf_tracker to ${archiveName} to preserve all historical data...`);
    await maintenanceClient.$queryRawUnsafe(`
      ALTER DATABASE "mf_tracker" RENAME TO "${archiveName}";
    `);
    console.log(`Successfully preserved original mf_tracker as ${archiveName}.`);

    // 4. Rename mf_tracker_v2 to mf_tracker
    console.log('[Step 3] Renaming mf_tracker_v2 to mandatory PDF name mf_tracker...');
    await maintenanceClient.$queryRawUnsafe(`
      ALTER DATABASE "mf_tracker_v2" RENAME TO "mf_tracker";
    `);
    console.log('Successfully renamed mf_tracker_v2 to mf_tracker.');

    console.log('\n[Step 4] Verifying new mf_tracker database...');
    const clientNew = new PrismaClient({
      datasources: { db: { url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker?schema=public' } }
    });
    
    const fundCount = await clientNew.mutualFund.count();
    const verifiedCount = await clientNew.mutualFund.count({ where: { portfolioStatus: 'PORTFOLIO_VERIFIED' } });
    const holdingCount = await clientNew.fundHolding.count();
    const secCount = await clientNew.security.count();
    const amcCount = await clientNew.amc.count();
    
    console.log(`Verification Results in mf_tracker:`);
    console.log(`  Total AMCs:              ${amcCount}`);
    console.log(`  Total Mutual Funds:      ${fundCount}`);
    console.log(`  Verified Portfolio Funds:${verifiedCount}`);
    console.log(`  Total Holdings:          ${holdingCount}`);
    console.log(`  Total Securities:        ${secCount}`);

    await clientNew.$disconnect();
    console.log('\n=== SAFE DATABASE MIGRATION COMPLETED SUCCESSFULLY ===');

  } catch (err) {
    console.error('Migration error:', err);
    throw err;
  } finally {
    await maintenanceClient.$disconnect();
  }
}

safeMigrate().catch(e => {
  console.error('Fatal:', e);
  process.exit(1);
});
