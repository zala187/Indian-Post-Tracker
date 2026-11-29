// Task 17C: Read-Only PostgreSQL Catalog Security Audit Script
const path = require('path');
const dotenv = require('dotenv');
dotenv.config({ path: path.resolve(__dirname, '../.env') });
const { createReadOnlyAuditClient } = require('../src/utils/testDatabaseGuard.cjs');

const auditClient = createReadOnlyAuditClient('PROD_READONLY_DATABASE_URL');
const prisma = auditClient.prisma;

async function audit() {
  console.log('================================================================');
  console.log(' TASK 17C: POSTGRESQL AUDIT IMMUTABILITY READ-ONLY AUDIT       ');
  console.log('================================================================\n');

  // 1. Trigger definitions and enabled status
  console.log('--- 1. TRIGGER DEFINITIONS & ENABLED STATUS ---');
  const triggers = await prisma.$queryRawUnsafe(`
    SELECT 
      t.tgname AS trigger_name,
      t.tgenabled AS trigger_enabled_code,
      CASE t.tgenabled
        WHEN 'O' THEN 'ENABLED (origin and local)'
        WHEN 'D' THEN 'DISABLED'
        WHEN 'R' THEN 'REPLICA ONLY'
        WHEN 'A' THEN 'ALWAYS'
        ELSE 'UNKNOWN'
      END AS enabled_status,
      c.relname AS table_name,
      p.proname AS function_name,
      pg_get_triggerdef(t.oid) AS trigger_definition
    FROM pg_trigger t
    JOIN pg_class c ON t.tgrelid = c.oid
    JOIN pg_proc p ON t.tgfoid = p.oid
    WHERE c.relname = 'metadata_audit_logs'
      AND NOT t.tgisinternal
    ORDER BY t.tgname;
  `);
  console.table(triggers);

  // 1b. Trigger function source code
  console.log('\n--- 1b. TRIGGER FUNCTION SOURCE CODE ---');
  const funcDef = await prisma.$queryRawUnsafe(`
    SELECT proname, prosrc 
    FROM pg_proc 
    WHERE proname = 'prevent_metadata_audit_log_mutation';
  `);
  console.table(funcDef);

  // 2. Table ownership and permissions
  console.log('\n--- 2. TABLE OWNERSHIP & PERMISSIONS ---');
  const tableOwner = await prisma.$queryRawUnsafe(`
    SELECT 
      schemaname, 
      tablename, 
      tableowner 
    FROM pg_tables 
    WHERE tablename = 'metadata_audit_logs';
  `);
  console.table(tableOwner);

  // 2b. Table privileges from information_schema
  console.log('\n--- 2b. TABLE PRIVILEGES ---');
  const privileges = await prisma.$queryRawUnsafe(`
    SELECT 
      grantee, 
      privilege_type, 
      is_grantable 
    FROM information_schema.table_privileges 
    WHERE table_name = 'metadata_audit_logs'
    ORDER BY grantee, privilege_type;
  `);
  console.table(privileges);

  // 2c. Role attributes
  console.log('\n--- 2c. ROLE ATTRIBUTES ---');
  const roles = await prisma.$queryRawUnsafe(`
    SELECT 
      rolname, 
      rolsuper, 
      rolinherit, 
      rolcreaterole, 
      rolcreatedb, 
      rolcanlogin,
      rolreplication,
      rolbypassrls
    FROM pg_roles 
    WHERE rolname IN ('postgres', 'mf_app_user', 'public');
  `);
  console.table(roles);

  // 2d. Role memberships / inheritance
  console.log('\n--- 2d. ROLE MEMBERSHIPS (INHERITANCE) ---');
  const memberships = await prisma.$queryRawUnsafe(`
    SELECT 
      r.rolname AS member, 
      m.rolname AS role_assigned, 
      a.admin_option 
    FROM pg_auth_members a
    JOIN pg_roles r ON a.member = r.oid
    JOIN pg_roles m ON a.roleid = m.oid;
  `);
  console.log('Role memberships found:', memberships.length);
  if (memberships.length > 0) console.table(memberships);

  // 3. Foreign key constraints and ON DELETE behavior
  console.log('\n--- 3. FOREIGN KEY CONSTRAINTS & ON DELETE BEHAVIOR ---');
  const fkConstraints = await prisma.$queryRawUnsafe(`
    SELECT 
      tc.constraint_name, 
      tc.table_name, 
      kcu.column_name, 
      ccu.table_name AS foreign_table_name, 
      ccu.column_name AS foreign_column_name,
      rc.delete_rule,
      rc.update_rule
    FROM information_schema.table_constraints AS tc 
    JOIN information_schema.key_column_usage AS kcu 
      ON tc.constraint_name = kcu.constraint_name 
    JOIN information_schema.constraint_column_usage AS ccu 
      ON ccu.constraint_name = tc.constraint_name 
    JOIN information_schema.referential_constraints AS rc 
      ON rc.constraint_name = tc.constraint_name
    WHERE tc.table_name = 'metadata_audit_logs';
  `);
  console.table(fkConstraints);

  // 4. Current table row count
  console.log('\n--- 4. CURRENT METADATA AUDIT LOGS ROW COUNT ---');
  const count = await prisma.$queryRawUnsafe(`
    SELECT count(*)::int AS row_count FROM metadata_audit_logs;
  `);
  console.log('Current rows in metadata_audit_logs:', count[0].row_count);

  await prisma.$disconnect();
}

audit().catch(async (e) => {
  console.error('Audit Error:', e);
  await prisma.$disconnect();
  process.exit(1);
});
