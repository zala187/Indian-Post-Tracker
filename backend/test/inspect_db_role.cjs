const { PrismaClient } = require('../node_modules/@prisma/client');
const prisma = new PrismaClient();

async function run() {
  const [u] = await prisma.$queryRawUnsafe(`
    SELECT current_user, session_user, current_setting('is_superuser') as is_superuser;
  `);
  console.log('Database User Info:', u);

  // Check privileges of this role on all 6 tables
  const privs = await prisma.$queryRawUnsafe(`
    SELECT table_name, privilege_type 
    FROM information_schema.role_table_grants 
    WHERE grantee = current_user AND table_schema = 'public'
    ORDER BY table_name, privilege_type;
  `);
  console.log('--- ROLE TABLE GRANTS FOR CURRENT_USER ---');
  console.table(privs);

  // Also check if current_user is superuser or table owner
  const ownership = await prisma.$queryRawUnsafe(`
    SELECT tablename, tableowner 
    FROM pg_tables 
    WHERE schemaname = 'public'
    ORDER BY tablename;
  `);
  console.log('--- TABLE OWNERSHIP ---');
  console.table(ownership);

  // Check what roles exist and their attributes
  const roles = await prisma.$queryRawUnsafe(`
    SELECT rolname, rolsuper, rolinherit, rolcreaterole, rolcreatedb, rolcanlogin 
    FROM pg_roles 
    WHERE rolname IN (current_user, 'postgres', 'mf_app_user');
  `);
  console.log('--- ROLES IN DATABASE ---');
  console.table(roles);

  await prisma.$disconnect();
}
run().catch(console.error);
