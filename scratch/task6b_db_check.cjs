const path = require('path');
const { PrismaClient } = require(path.join(__dirname, '../backend/node_modules/@prisma/client'));
const prisma = new PrismaClient({
  datasources: { db: { url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker?schema=public' } }
});

async function main() {
  const amcs = await prisma.amc.count();
  const mutual_funds = await prisma.mutualFund.count();
  const securities = await prisma.security.count();
  const fund_holdings = await prisma.fundHolding.count();
  const batch_sync_logs = await prisma.batchSyncLog.count();
  const verified_funds = await prisma.mutualFund.count({ where: { portfolioStatus: 'PORTFOLIO_VERIFIED' } });
  
  console.log(JSON.stringify({
    amcs,
    mutual_funds,
    securities,
    fund_holdings,
    batch_sync_logs,
    verified_funds
  }, null, 2));
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
