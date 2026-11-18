const { PrismaClient } = require('../node_modules/@prisma/client');
const prisma = new PrismaClient();

async function run() {
  console.log('--- POSTGRESQL LOGGING SETTINGS ---');
  const settings = await prisma.$queryRawUnsafe(`
    SELECT name, setting, unit, context, source 
    FROM pg_settings 
    WHERE name IN (
      'log_destination', 'log_directory', 'log_filename', 
      'log_statement', 'log_min_duration_statement', 'logging_collector',
      'data_directory', 'log_min_messages', 'log_duration'
    )
    ORDER BY name;
  `);
  console.table(settings);

  // Check pg_stat_activity for recent queries or connections
  const activity = await prisma.$queryRawUnsafe(`
    SELECT pid, usename, client_addr, backend_start, query_start, state, query 
    FROM pg_stat_activity 
    WHERE datname = 'mf_tracker';
  `);
  console.log('--- CURRENT PG_STAT_ACTIVITY ---');
  console.table(activity);

  await prisma.$disconnect();
}
run().catch(console.error);
