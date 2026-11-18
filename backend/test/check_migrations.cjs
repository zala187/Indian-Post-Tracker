const { PrismaClient } = require('../node_modules/@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const migrations = await prisma.$queryRawUnsafe('SELECT id, checksum, finished_at, migration_name, applied_steps_count FROM _prisma_migrations ORDER BY finished_at ASC;');
  console.log('Applied Prisma Migrations:');
  console.table(migrations);
  await prisma.$disconnect();
}

main().catch(async (e) => {
  console.error(e);
  await prisma.$disconnect();
  process.exit(1);
});
