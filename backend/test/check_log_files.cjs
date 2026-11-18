const fs = require('fs');
const path = require('path');
const { PrismaClient } = require('../node_modules/@prisma/client');
const prisma = new PrismaClient();

async function run() {
  console.log('--- CHECKING LOG FILES & WAL EVIDENCE ---');
  
  // Check if we can read log file list via PostgreSQL built-in functions
  try {
    const logFiles = await prisma.$queryRawUnsafe(`
      SELECT name, size, modification 
      FROM pg_ls_logdir() 
      ORDER BY modification DESC 
      LIMIT 10;
    `);
    console.log('PostgreSQL log files:');
    console.table(logFiles);

    // If there is a current log file, check if we can read recent lines
    if (logFiles && logFiles.length > 0) {
      const currentLog = logFiles[0].name;
      console.log(`Current log file: ${currentLog}`);
      const content = await prisma.$queryRawUnsafe(`
        SELECT line_number, message 
        FROM pg_read_error_log(${currentLog}) 
        LIMIT 20;
      `).catch(err => {
        return `pg_read_error_log not available: ${err.message}`;
      });
      console.log('Log content probe:', content);
    }
  } catch (err) {
    console.log('pg_ls_logdir error:', err.message);
  }

  // Also check database transactions count
  const [dbStats] = await prisma.$queryRawUnsafe(`
    SELECT datname, xact_commit, xact_rollback, blks_read, blks_hit, tup_returned, tup_fetched, tup_inserted, tup_updated, tup_deleted 
    FROM pg_stat_database 
    WHERE datname = 'mf_tracker';
  `);
  console.log('Database Stats (pg_stat_database):');
  console.table(dbStats);

  await prisma.$disconnect();
}
run().catch(console.error);
