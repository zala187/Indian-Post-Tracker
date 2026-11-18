const path = require('path');
const { PrismaClient } = require(path.resolve(__dirname, '../backend/node_modules/@prisma/client'));

const prisma = new PrismaClient({
  datasources: { db: { url: 'postgresql://mf_app_user:mf_app_password_2026@localhost:5432/mf_tracker?schema=public' } }
});

async function testDoBlockSyntax() {
  try {
    await prisma.$executeRawUnsafe(`
      DO $$
      BEGIN
        IF current_database() <> 'mf_tracker' THEN
          RAISE EXCEPTION 'Transaction aborted: database mismatch, expected mf_tracker, got %', current_database();
        END IF;
        IF current_schema() <> 'public' THEN
          RAISE EXCEPTION 'Transaction aborted: schema mismatch, expected public, got %', current_schema();
        END IF;
        IF current_user <> 'mf_app_user' THEN
          RAISE EXCEPTION 'Transaction aborted: role mismatch, expected mf_app_user, got %', current_user;
        END IF;
      END $$;
    `);
    console.log('DO_BLOCK_SYNTAX_VALID: Successfully parsed and executed PL/pgSQL DO block with 0 errors');
  } catch (e) {
    console.error('DO_BLOCK_ERROR:', e.message);
  } finally {
    await prisma.$disconnect();
  }
}
testDoBlockSyntax();
