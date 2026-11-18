const { PrismaClient } = require('../node_modules/@prisma/client');
const prisma = new PrismaClient();

async function run() {
  const tables = ['amcs', 'mutual_funds', 'securities', 'fund_holdings', 'batch_sync_logs', 'metadata_audit_logs'];
  
  for (const t of tables) {
    const cols = await prisma.$queryRawUnsafe(`
      SELECT column_name, data_type, column_default, is_nullable 
      FROM information_schema.columns 
      WHERE table_name = '${t}' AND table_schema = 'public'
      ORDER BY ordinal_position;
    `);
    console.log(`\n--- TABLE: ${t} (${cols.length} columns) ---`);
    console.table(cols);
  }

  await prisma.$disconnect();
}
run().catch(console.error);
