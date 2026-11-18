const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient({
  datasources: { db: { url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker_test?schema=public' } }
});

async function main() {
  const hldCols = await prisma.$queryRawUnsafe(`
    SELECT column_name, data_type 
    FROM information_schema.columns 
    WHERE table_name = 'fund_holdings';
  `);
  console.log('fund_holdings columns:', hldCols.map(c => c.column_name));
  await prisma.$disconnect();
}

main();
