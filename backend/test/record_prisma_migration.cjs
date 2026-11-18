const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const { PrismaClient } = require('../node_modules/@prisma/client');

const prisma = new PrismaClient();

async function main() {
  const migrationDir = path.resolve(__dirname, '../prisma/migrations/20261117183000_create_metadata_audit_logs');
  const migrationFile = path.join(migrationDir, 'migration.sql');
  const content = fs.readFileSync(migrationFile, 'utf8');
  const checksum = crypto.createHash('sha256').update(content).digest('hex');
  const migrationName = '20261117183000_create_metadata_audit_logs';

  const existing = await prisma.$queryRawUnsafe(
    'SELECT id FROM _prisma_migrations WHERE migration_name = $1;',
    migrationName
  );

  if (existing.length === 0) {
    const id = crypto.randomUUID();
    const now = new Date();
    await prisma.$executeRawUnsafe(
      `INSERT INTO _prisma_migrations (
        id, checksum, finished_at, migration_name, logs, rolled_back_at, started_at, applied_steps_count
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8);`,
      id, checksum, now, migrationName, null, null, now, 1
    );
    console.log(`Successfully recorded migration "${migrationName}" (checksum: ${checksum})`);
  } else {
    console.log(`Migration "${migrationName}" is already recorded.`);
  }

  const all = await prisma.$queryRawUnsafe('SELECT id, migration_name, finished_at FROM _prisma_migrations ORDER BY finished_at ASC;');
  console.table(all);
  await prisma.$disconnect();
}

main().catch(async (e) => {
  console.error(e);
  await prisma.$disconnect();
  process.exit(1);
});
