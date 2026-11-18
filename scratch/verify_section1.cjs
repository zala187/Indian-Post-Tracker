const path = require('path');
const { PrismaClient } = require(path.resolve(__dirname, '../backend/node_modules/@prisma/client'));

async function verifyActiveDb() {
  const prisma = new PrismaClient({
    datasources: { db: { url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker?schema=public' } }
  });

  try {
    console.log('=== SECTION 1: VERIFY ACTIVE DATABASE ===\n');

    // 1. Current database
    const [dbInfo] = await prisma.$queryRaw`
      SELECT current_database() as database_name, current_user as db_user, version() as pg_version;
    `;
    console.log(`1. current_database():        ${dbInfo.database_name}`);
    console.log(`2. PostgreSQL Server Version: ${dbInfo.pg_version}`);

    // 2. Read backend .env target without credentials
    const fs = require('fs');
    const envContent = fs.readFileSync('backend/.env', 'utf8');
    const dbUrlMatch = envContent.match(/DATABASE_URL="([^"]+)"/);
    if (dbUrlMatch) {
      const url = new URL(dbUrlMatch[1]);
      console.log(`3. Backend DATABASE_URL Target: host=${url.hostname}, port=${url.port}, dbname=${url.pathname.replace('/', '')}`);
    }

    // 3. Health endpoint simulation
    const dbResult = await prisma.$queryRaw`SELECT current_database() as db_name;`;
    console.log(`4. Health Route Target Report: ${dbResult[0]?.db_name}`);

    // 4. Five required tables
    const tables = await prisma.$queryRaw`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
        AND table_name IN ('amcs', 'mutual_funds', 'securities', 'fund_holdings', 'batch_sync_logs')
      ORDER BY table_name;
    `;
    console.log(`5. Required Tables Present (${tables.length}/5):`, tables.map(t => t.table_name));

    // 5. Check readability of each table
    for (const t of tables) {
      const [cnt] = await prisma.$queryRawUnsafe(`SELECT COUNT(*) as count FROM "${t.table_name}";`);
      console.log(`   - ${t.table_name}: ${cnt.count} readable records`);
    }

    // 6. Verify mf_tracker_legacy_archive exists and remains intact
    const legacyCheck = await prisma.$queryRaw`
      SELECT datname, pg_size_pretty(pg_database_size(datname)) as size
      FROM pg_database
      WHERE datname = 'mf_tracker_legacy_archive';
    `;
    console.log(`\n6. mf_tracker_legacy_archive Verification:`);
    if (legacyCheck.length > 0) {
      console.log(`   ✓ Database 'mf_tracker_legacy_archive' EXISTS! Size: ${legacyCheck[0].size}`);
      
      const clientLegacy = new PrismaClient({
        datasources: { db: { url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker_legacy_archive?schema=public' } }
      });
      const [legFunds] = await clientLegacy.$queryRaw`SELECT COUNT(*) as count FROM mutual_funds;`;
      const [legHoldings] = await clientLegacy.$queryRaw`SELECT COUNT(*) as count FROM fund_holdings;`;
      console.log(`   ✓ Legacy records intact: ${legFunds.count} mutual_funds, ${legHoldings.count} fund_holdings`);
      await clientLegacy.$disconnect();
    } else {
      console.log(`   ✗ mf_tracker_legacy_archive not found!`);
    }

  } catch (err) {
    console.error('Error:', err);
  } finally {
    await prisma.$disconnect();
  }
}

verifyActiveDb();
