const { PrismaClient } = require('@prisma/client');

const TEST_DB_URL = 'postgresql://postgres:7043@localhost:5432/mf_tracker_task4_isolated?schema=public';
const prisma = new PrismaClient({ datasources: { db: { url: TEST_DB_URL } } });

async function checkZerodhaUnav() {
  const schemes = await prisma.mutualFund.findMany({
    where: { amcId: 49 },
    select: { id: true, schemeCode: true, schemeName: true, planType: true, optionType: true, portfolioStatus: true }
  });
  console.log(`Zerodha total schemes in DB: ${schemes.length}`);
  const unav = schemes.filter(s => s.portfolioStatus === 'PORTFOLIO_UNAVAILABLE');
  console.log(`Zerodha unavailable schemes (${unav.length}):`);
  console.table(unav);
  await prisma.$disconnect();
}

checkZerodhaUnav().catch(console.error);
