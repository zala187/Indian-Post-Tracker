const { PrismaClient } = require('../node_modules/@prisma/client');
const prisma = new PrismaClient();

async function run() {
  console.log('--- TABLE TIMESTAMPS VERIFICATION ---');

  // 1. Max updated_at and created_at on mutual_funds
  const [mfTime] = await prisma.$queryRawUnsafe(`
    SELECT max(created_at) as max_created, max(updated_at) as max_updated 
    FROM mutual_funds;
  `);
  console.log('mutual_funds timestamps:');
  console.log('  Max created_at:', mfTime.max_created);
  console.log('  Max updated_at:', mfTime.max_updated);

  // 2. Max created_at on fund_holdings
  const [fhTime] = await prisma.$queryRawUnsafe(`
    SELECT max(created_at) as max_created 
    FROM fund_holdings;
  `);
  console.log('\nfund_holdings timestamps:');
  console.log('  Max created_at:', fhTime.max_created);

  // 3. Max created_at and updated_at on securities
  const [secTime] = await prisma.$queryRawUnsafe(`
    SELECT max(created_at) as max_created, max(updated_at) as max_updated 
    FROM securities;
  `);
  console.log('\nsecurities timestamps:');
  console.log('  Max created_at:', secTime.max_created);
  console.log('  Max updated_at:', secTime.max_updated);

  // 4. Max started_at on batch_sync_logs
  const [batchTime] = await prisma.$queryRawUnsafe(`
    SELECT max(started_at) as max_started 
    FROM batch_sync_logs;
  `);
  console.log('\nbatch_sync_logs timestamps:');
  console.log('  Max started_at:', batchTime.max_started);

  // 5. Count of metadata_audit_logs
  const [auditCount] = await prisma.$queryRawUnsafe(`
    SELECT count(*) as cnt 
    FROM metadata_audit_logs;
  `);
  console.log('\nmetadata_audit_logs count:', auditCount.cnt);

  // 6. Check if any mutual_fund was updated during Task 18 / 18A:
  // Task 18 started around 2026-11-17T17:00:00Z (22:30 IST).
  const [recentMfUpdates] = await prisma.$queryRawUnsafe(`
    SELECT count(*) as cnt 
    FROM mutual_funds 
    WHERE updated_at >= '2026-11-17 16:00:00+00';
  `);
  console.log('\nmutual_funds updated after 2026-11-17 16:00:00 UTC (during Task 18/18A):', recentMfUpdates.cnt);

  const [recentFhCreates] = await prisma.$queryRawUnsafe(`
    SELECT count(*) as cnt 
    FROM fund_holdings 
    WHERE created_at >= '2026-11-17 16:00:00+00';
  `);
  console.log('fund_holdings created after 2026-11-17 16:00:00 UTC (during Task 18/18A):', recentFhCreates.cnt);

  await prisma.$disconnect();
}
run().catch(console.error);
