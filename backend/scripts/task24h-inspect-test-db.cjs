const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient({
  datasources: { db: { url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker_test?schema=public' } }
});

async function main() {
  try {
    const tables = await prisma.$queryRawUnsafe(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public'
    `);
    console.log('Tables in mf_tracker_test:', tables.map(t => t.table_name));
  } catch (err) {
    console.error('Error querying mf_tracker_test:', err.message);
  } finally {
    await prisma.$disconnect();
  }
}

main();
