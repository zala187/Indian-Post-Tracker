const { PrismaClient } = require('../node_modules/@prisma/client');
const prisma = new PrismaClient();

async function run() {
  try {
    const [log] = await prisma.$queryRawUnsafe(`
      SELECT pg_read_file('log/postgresql-2026-11-17_193358.log') as log_text;
    `);
    console.log('--- RECENT LOG CONTENT (log/postgresql-2026-11-17_193358.log) ---');
    console.log(log.log_text.slice(0, 3000));
    console.log('...\n[End excerpt] Total length:', log.log_text.length);
  } catch (err) {
    console.log('pg_read_file error:', err.message);
  }

  await prisma.$disconnect();
}
run().catch(console.error);
