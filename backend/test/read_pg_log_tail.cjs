const { PrismaClient } = require('../node_modules/@prisma/client');
const prisma = new PrismaClient();

async function run() {
  const [log] = await prisma.$queryRawUnsafe(`
    SELECT pg_read_file('log/postgresql-2026-11-17_193358.log') as log_text;
  `);
  console.log('--- RECENT LOG CONTENT (TAIL) ---');
  console.log(log.log_text.slice(-4000));

  await prisma.$disconnect();
}
run().catch(console.error);
