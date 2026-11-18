const { PrismaClient } = require('@prisma/client');

const prismaTest = new PrismaClient({
  datasources: { db: { url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker_test?schema=public' } }
});

const prismaPostgres = new PrismaClient({
  datasources: { db: { url: 'postgresql://postgres:<admin_password>@localhost:5432/postgres?schema=public' } }
});

async function main() {
  console.log('=== Inspecting mf_tracker_test Database Contents & Structure ===');
  
  // Table row counts in mf_tracker_test
  const tables = ['amcs', 'mutual_funds', 'securities', 'fund_holdings', 'batch_sync_logs', 'metadata_refresh_logs', 'fund_metadata_history'];
  for (const t of tables) {
    try {
      const res = await prismaTest.$queryRawUnsafe(`SELECT COUNT(*)::int as count FROM ${t};`);
      console.log(`Table ${t.padEnd(25)}: ${res[0].count} rows`);
    } catch (e) {
      console.log(`Table ${t.padEnd(25)}: [Error or Missing: ${e.message.split('\n')[0]}]`);
    }
  }

  // Check sample mutual_funds in mf_tracker_test
  const sampleFunds = await prismaTest.$queryRawUnsafe(`
    SELECT id, scheme_code, scheme_name, category, created_at 
    FROM mutual_funds 
    LIMIT 5;
  `);
  console.log('\nSample mutual_funds in mf_tracker_test:');
  console.log(sampleFunds);

  // Check if our test rollback record leaked into mf_tracker_test
  const leakedFund = await prismaTest.$queryRawUnsafe(`
    SELECT * FROM mutual_funds WHERE scheme_code = 'TEST_ROLLBACK_999999';
  `);
  console.log('\nLeaked Test Fund Check:', leakedFund);

  const leakedSec = await prismaTest.$queryRawUnsafe(`
    SELECT * FROM securities WHERE isin IN ('INTEST000001', 'INTEST000002');
  `);
  console.log('Leaked Test Securities Check:', leakedSec);

  // Check PostgreSQL server capabilities for creating disposable databases
  console.log('\n=== PostgreSQL Server Database Capabilities ===');
  const dbs = await prismaPostgres.$queryRawUnsafe(`
    SELECT datname, pg_size_pretty(pg_database_size(datname)) as size 
    FROM pg_database 
    WHERE datistemplate = false;
  `);
  console.log('Existing Non-Template Databases:');
  console.log(dbs);

  await prismaTest.$disconnect();
  await prismaPostgres.$disconnect();
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
