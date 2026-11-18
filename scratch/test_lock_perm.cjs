const path = require('path');
const { PrismaClient } = require(path.resolve(__dirname, '../backend/node_modules/@prisma/client'));

const prisma = new PrismaClient({
  datasources: {
    db: { url: 'postgresql://mf_app_user:mf_app_password_2026@localhost:5432/mf_tracker?schema=public' }
  }
});

async function testLock() {
  try {
    await prisma.$transaction(async (tx) => {
      // Test lock table
      await tx.$executeRawUnsafe('LOCK TABLE fund_holdings IN SHARE ROW EXCLUSIVE MODE;');
      console.log('LOCK_SUCCESS: mf_app_user can successfully acquire SHARE ROW EXCLUSIVE lock on fund_holdings');
      // Rollback intentionally so no side effect
      throw new Error('TEST_LOCK_ROLLBACK_INTENTIONAL');
    });
  } catch (e) {
    if (e.message.includes('TEST_LOCK_ROLLBACK_INTENTIONAL')) {
      console.log('Lock test completed and rolled back cleanly.');
    } else {
      console.error('Lock test error:', e.message);
    }
  } finally {
    await prisma.$disconnect();
  }
}
testLock();
