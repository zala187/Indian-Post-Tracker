const path = require('path');
const dotenv = require(path.resolve(__dirname, '../backend/node_modules/dotenv'));
dotenv.config({ path: path.resolve(__dirname, '../backend/.env') });
const { PrismaClient } = require(path.resolve(__dirname, '../backend/node_modules/@prisma/client'));

const prisma = new PrismaClient();

async function main() {
  try {
    // 1. Query all roles
    const roles = await prisma.$queryRawUnsafe(`
      SELECT rolname, rolsuper, rolinherit, rolcreaterole, rolcreatedb, rolcanlogin, rolconnlimit 
      FROM pg_roles 
      ORDER BY rolname
    `);
    console.log('ALL_ROLES:', JSON.stringify(roles, null, 2));

    // 2. Query all tables in public schema
    const tables = await prisma.$queryRawUnsafe(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      ORDER BY table_name
    `);
    console.log('ALL_TABLES:', JSON.stringify(tables.map(t => t.table_name)));

    // 3. Query all sequences
    const sequences = await prisma.$queryRawUnsafe(`
      SELECT sequence_name 
      FROM information_schema.sequences 
      WHERE sequence_schema = 'public' 
      ORDER BY sequence_name
    `);
    console.log('ALL_SEQUENCES:', JSON.stringify(sequences.map(s => s.sequence_name)));

    // 4. Query all triggers
    const triggers = await prisma.$queryRawUnsafe(`
      SELECT trigger_name, event_manipulation, event_object_table, action_statement 
      FROM information_schema.triggers 
      WHERE trigger_schema = 'public'
    `);
    console.log('ALL_TRIGGERS:', JSON.stringify(triggers));

    // 5. Query all constraints and indexes
    const indexes = await prisma.$queryRawUnsafe(`
      SELECT tablename, indexname, indexdef 
      FROM pg_indexes 
      WHERE schemaname = 'public' 
      ORDER BY tablename, indexname
    `);
    console.log('INDEX_COUNT:', indexes.length);

    // 6. Check scheme 120377 current state
    const [fund120377] = await prisma.$queryRawUnsafe(`
      SELECT id, amc_id, scheme_code, isin, scheme_name, category, plan_type, option_type, 
             aum_crores, expense_ratio, latest_nav, nav_date, fund_manager, benchmark, exit_load, portfolio_status
      FROM mutual_funds 
      WHERE scheme_code = '120377'
    `);
    console.log('SCHEME_120377_CURRENT:', JSON.stringify(fund120377));

    // Check if 120377 has holdings
    if (fund120377) {
      const [holdings120377] = await prisma.$queryRawUnsafe(`
        SELECT count(*)::int as count FROM fund_holdings WHERE mutual_fund_id = ${fund120377.id}
      `);
      console.log('SCHEME_120377_HOLDINGS_COUNT:', holdings120377.count);
    }

  } catch (err) {
    console.error('ERROR:', err);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

main();
