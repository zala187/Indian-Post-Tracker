const { PrismaClient } = require('../node_modules/@prisma/client');
const prisma = new PrismaClient();

async function run() {
  const [amcTime] = await prisma.$queryRawUnsafe(`
    SELECT max(created_at) as max_created, max(updated_at) as max_updated FROM amcs;
  `);
  console.log('amcs timestamps:', amcTime);

  // Check fund_holdings: does it have any xmin / transaction id recent?
  // In PostgreSQL, every row has a system column `xmin` (the transaction ID that inserted it).
  // We can query the max xmin or check if any row was inserted in recent transactions!
  const [txInfo] = await prisma.$queryRawUnsafe(`
    SELECT txid_current(), txid_snapshot_xmin(txid_current_snapshot()), txid_snapshot_xmax(txid_current_snapshot());
  `);
  console.log('Transaction Info:', txInfo);

  await prisma.$disconnect();
}
run().catch(console.error);
