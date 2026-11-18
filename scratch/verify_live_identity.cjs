const path = require('path');
const dotenv = require(path.resolve(__dirname, '../backend/node_modules/dotenv'));
dotenv.config({ path: path.resolve(__dirname, '../backend/.env') });
const { PrismaClient } = require(path.resolve(__dirname, '../backend/node_modules/@prisma/client'));

const prisma = new PrismaClient();

async function main() {
  try {
    const [dbInfo] = await prisma.$queryRawUnsafe('SELECT current_database() as db, current_schema() as schema, inet_server_addr() as server_ip, inet_server_port() as server_port, current_user as role, session_user as session_role');
    console.log('DB_IDENTITY:', JSON.stringify({
      database: dbInfo.db,
      schema: dbInfo.schema,
      server_ip: String(dbInfo.server_ip || '127.0.0.1'),
      server_port: Number(dbInfo.server_port || 5432),
      role: dbInfo.role,
      session_role: dbInfo.session_role
    }));

    const [rolePrivs] = await prisma.$queryRawUnsafe('SELECT rolname, rolsuper, rolinherit, rolcreaterole, rolcreatedb, rolcanlogin FROM pg_roles WHERE rolname = current_user');
    console.log('ROLE_PRIVILEGES:', JSON.stringify(rolePrivs));

    const [amcCount] = await prisma.$queryRawUnsafe('SELECT count(*)::int as count FROM amcs');
    const [fundCount] = await prisma.$queryRawUnsafe('SELECT count(*)::int as count FROM mutual_funds');
    const [secCount] = await prisma.$queryRawUnsafe('SELECT count(*)::int as count FROM securities');
    const [holdCount] = await prisma.$queryRawUnsafe('SELECT count(*)::int as count FROM fund_holdings');
    const [logCount] = await prisma.$queryRawUnsafe('SELECT count(*)::int as count FROM batch_sync_logs');
    const [verifiedFunds] = await prisma.$queryRawUnsafe("SELECT count(*)::int as count FROM mutual_funds WHERE portfolio_status = 'PORTFOLIO_VERIFIED'");

    console.log('DB_COUNTS:', JSON.stringify({
      amcs: amcCount.count,
      mutual_funds: fundCount.count,
      securities: secCount.count,
      fund_holdings: holdCount.count,
      batch_sync_logs: logCount.count,
      verified_funds: verifiedFunds.count
    }));

  } catch (err) {
    console.error('ERROR:', err);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

main();
