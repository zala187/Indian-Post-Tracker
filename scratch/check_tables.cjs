const path = require('path');
const { PrismaClient } = require(path.join(__dirname, '../backend/node_modules/@prisma/client'));
const prisma = new PrismaClient({
  datasources: { db: { url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker?schema=public' } }
});

async function main() {
  const tables = await prisma.$queryRaw`
    SELECT table_name 
    FROM information_schema.tables 
    WHERE table_schema = 'public';
  `;
  console.log('Tables in public schema:', tables.map(t => t.table_name));
}

main()
  .catch(console.error)
  .finally(async () => {
    await prisma.$disconnect();
  });
