const path = require('path');
const dotenv = require(path.resolve(__dirname, '../backend/node_modules/dotenv'));
dotenv.config({ path: path.resolve(__dirname, '../backend/.env') });
const { PrismaClient } = require(path.resolve(__dirname, '../backend/node_modules/@prisma/client'));

const prisma = new PrismaClient();

async function main() {
  try {
    // Check table permissions for mf_app_user
    const tablePerms = await prisma.$queryRawUnsafe(`
      SELECT grantee, table_schema, table_name, privilege_type 
      FROM information_schema.role_table_grants 
      WHERE grantee = 'mf_app_user' AND table_schema = 'public'
      ORDER BY table_name, privilege_type
    `);
    console.log('MF_APP_USER_TABLE_PERMS:', JSON.stringify(tablePerms, null, 2));

    // Check sequence permissions for mf_app_user
    const seqPerms = await prisma.$queryRawUnsafe(`
      SELECT grantee, routine_schema, routine_name, privilege_type
      FROM information_schema.routine_privileges
      WHERE grantee = 'mf_app_user'
    `);
    console.log('MF_APP_USER_ROUTINE_PERMS:', JSON.stringify(seqPerms, null, 2));

    const seqUsage = await prisma.$queryRawUnsafe(`
      SELECT sequence_name, has_sequence_privilege('mf_app_user', sequence_name, 'USAGE') as has_usage,
             has_sequence_privilege('mf_app_user', sequence_name, 'SELECT') as has_select,
             has_sequence_privilege('mf_app_user', sequence_name, 'UPDATE') as has_update
      FROM information_schema.sequences
      WHERE sequence_schema = 'public'
    `);
    console.log('MF_APP_USER_SEQUENCE_PERMS:', JSON.stringify(seqUsage, null, 2));

  } catch (err) {
    console.error('ERROR:', err);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

main();
