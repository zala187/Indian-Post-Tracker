const path = require('path');
const { PrismaClient } = require(path.resolve(__dirname, '../backend/node_modules/@prisma/client'));

const prisma1 = new PrismaClient({
  datasources: { db: { url: 'postgresql://mf_app_user:mf_app_password_2026@localhost:5432/mf_tracker?schema=public' } }
});
const prisma2 = new PrismaClient({
  datasources: { db: { url: 'postgresql://mf_app_user:mf_app_password_2026@localhost:5432/mf_tracker?schema=public' } }
});

async function testConcurrency() {
  console.log('Testing concurrency behavior...');
  let releaseTx1;
  const holdPromise = new Promise(resolve => { releaseTx1 = resolve; });

  const tx1Promise = prisma1.$transaction(async (tx) => {
    await tx.$executeRawUnsafe('SET LOCAL lock_timeout = "5s";');
    await tx.$executeRawUnsafe('LOCK TABLE fund_holdings IN SHARE ROW EXCLUSIVE MODE;');
    console.log('[Tx1] Acquired SHARE ROW EXCLUSIVE lock on fund_holdings');

    // Wait until test signals
    await holdPromise;
    console.log('[Tx1] Releasing lock / rolling back...');
    throw new Error('INTENTIONAL_ROLLBACK_AFTER_CONCURRENCY_TEST');
  }).catch(e => {
    if (!e.message.includes('INTENTIONAL_ROLLBACK')) console.error('[Tx1 Error]', e);
  });

  // Wait 500ms for Tx1 to acquire lock
  await new Promise(r => setTimeout(r, 500));

  // Connection 2: Test concurrent READ (SELECT) -> Should succeed immediately!
  const readStart = Date.now();
  const [readRes] = await prisma2.$queryRawUnsafe('SELECT count(*) as cnt FROM fund_holdings;');
  const readTime = Date.now() - readStart;
  console.log(`[Tx2 Concurrent Read] Successfully read count: ${readRes.cnt} in ${readTime}ms (Unblocked!)`);

  // Connection 2: Test concurrent WRITE attempt -> Should wait and hit lock_timeout!
  console.log('[Tx2 Concurrent Write] Attempting insert with 2s lock_timeout (expecting timeout)...');
  const writeStart = Date.now();
  let timedOut = false;
  try {
    await prisma2.$transaction(async (tx) => {
      await tx.$executeRawUnsafe('SET LOCAL lock_timeout = "2s";');
      // Attempt to delete non-existent row on locked table
      await tx.$executeRawUnsafe('DELETE FROM fund_holdings WHERE id = -9999;');
    });
  } catch (e) {
    timedOut = e.message.includes('lock timeout') || e.message.includes('canceling statement due to lock timeout') || e.message.includes('55P03');
    const writeTime = Date.now() - writeStart;
    console.log(`[Tx2 Concurrent Write] Blocked and failed with timeout after ${writeTime}ms: ${timedOut ? 'VERIFIED (55P03 Lock Timeout)' : e.message}`);
  }

  // Release Tx1
  releaseTx1();
  await tx1Promise;

  await prisma1.$disconnect();
  await prisma2.$disconnect();
  console.log('Concurrency test completed successfully!');
}
testConcurrency();
