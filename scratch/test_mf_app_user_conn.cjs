const path = require('path');
const { PrismaClient } = require(path.resolve(__dirname, '../backend/node_modules/@prisma/client'));

const appPrisma = new PrismaClient({
  datasources: {
    db: {
      url: 'postgresql://mf_app_user:mf_app_password_2026@localhost:5432/mf_tracker?schema=public',
    },
  },
});

async function testConn() {
  try {
    const [info] = await appPrisma.$queryRawUnsafe('SELECT current_user, session_user, current_database()');
    console.log('APP_USER_CONN_SUCCESS:', JSON.stringify(info));
  } catch (e) {
    console.error('APP_USER_CONN_FAIL:', e.message);
  } finally {
    await appPrisma.$disconnect();
  }
}
testConn();
