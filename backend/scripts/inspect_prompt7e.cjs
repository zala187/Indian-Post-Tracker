const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient({ datasources: { db: { url: 'postgresql://postgres:7043@localhost:5432/mf_tracker_task4_isolated?schema=public' } } });

async function main() {
  const columns = await prisma.$queryRaw`
    SELECT column_name, data_type, is_nullable
    FROM information_schema.columns
    WHERE table_name = 'metadata_audit_logs'
    ORDER BY ordinal_position;
  `;
  console.log('metadata_audit_logs columns:', columns);

  const rows = await prisma.$queryRaw`
    SELECT * FROM metadata_audit_logs ORDER BY id DESC LIMIT 5;
  `;
  console.log('metadata_audit_logs current rows:', rows);
}

main().catch(e => { console.error(e); process.exit(1); }).finally(() => prisma.$disconnect());
