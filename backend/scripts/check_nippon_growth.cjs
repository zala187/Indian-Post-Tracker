const { PrismaClient } = require('@prisma/client');

const TEST_DB_URL = 'postgresql://postgres:7043@localhost:5432/mf_tracker_task4_isolated?schema=public';
const prisma = new PrismaClient({ datasources: { db: { url: TEST_DB_URL } } });

async function checkNipponGrowth() {
  const funds = await prisma.mutualFund.findMany({
    where: { amcId: 3, schemeName: { contains: 'Growth', mode: 'insensitive' } },
    select: { id: true, schemeCode: true, schemeName: true, planType: true, optionType: true, portfolioStatus: true }
  });
  console.log(`Found ${funds.length} Nippon funds with Growth in name:`);
  console.table(funds.slice(0, 15));
  await prisma.$disconnect();
}

checkNipponGrowth().catch(console.error);
