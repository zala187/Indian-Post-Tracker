const { PrismaClient } = require('@prisma/client');

const TEST_DB_URL = 'postgresql://postgres:7043@localhost:5432/mf_tracker_task4_isolated?schema=public';
const prisma = new PrismaClient({ datasources: { db: { url: TEST_DB_URL } } });

async function checkHdfcSchemes() {
  const schemes = await prisma.mutualFund.findMany({
    where: {
      amcId: 2,
      OR: [
        { schemeName: { contains: 'Large Cap', mode: 'insensitive' } },
        { schemeName: { contains: 'Top 100', mode: 'insensitive' } },
        { schemeName: { contains: 'Mid Cap', mode: 'insensitive' } },
        { schemeName: { contains: 'Mid-Cap', mode: 'insensitive' } }
      ]
    },
    select: { id: true, schemeCode: true, schemeName: true, planType: true, optionType: true, portfolioStatus: true }
  });
  console.log(`HDFC Large & Mid Cap schemes (${schemes.length}):`);
  console.table(schemes);
  await prisma.$disconnect();
}

checkHdfcSchemes().catch(console.error);
