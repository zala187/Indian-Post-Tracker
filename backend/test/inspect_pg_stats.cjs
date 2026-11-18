const { PrismaClient } = require('../node_modules/@prisma/client');
const prisma = new PrismaClient();

async function run() {
  const stats = await prisma.$queryRawUnsafe(`
    SELECT relname, n_tup_ins, n_tup_upd, n_tup_del, n_live_tup, last_vacuum, last_autovacuum 
    FROM pg_stat_user_tables 
    WHERE schemaname = 'public'
    ORDER BY relname;
  `);
  console.log('--- PG_STAT_USER_TABLES ---');
  console.table(stats);

  // Also inspect timestamps of mutual_funds updated_at / created_at if any
  // Let's check table columns of mutual_funds
  const mfCols = await prisma.$queryRawUnsafe(`
    SELECT column_name, data_type 
    FROM information_schema.columns 
    WHERE table_name = 'mutual_funds' AND table_schema = 'public';
  `);
  console.log('--- MUTUAL_FUNDS COLUMNS ---');
  console.log(mfCols.map(c => c.column_name).join(', '));

  // Also check fund_holdings columns
  const fhCols = await prisma.$queryRawUnsafe(`
    SELECT column_name, data_type 
    FROM information_schema.columns 
    WHERE table_name = 'fund_holdings' AND table_schema = 'public';
  `);
  console.log('--- FUND_HOLDINGS COLUMNS ---');
  console.log(fhCols.map(c => c.column_name).join(', '));

  // Also check batch_sync_logs
  const latestBatch = await prisma.batchSyncLog.findFirst({
    orderBy: { id: 'desc' }
  });
  console.log('--- LATEST BATCH SYNC LOG ---');
  console.log(latestBatch);

  // Also check metadata_audit_logs
  const auditLogsCount = await prisma.metadataAuditLog.count();
  console.log('--- METADATA AUDIT LOGS COUNT ---', auditLogsCount);

  await prisma.$disconnect();
}
run().catch(console.error);
