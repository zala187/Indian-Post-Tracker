const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const funds = await prisma.mutualFund.findMany({
    where: { schemeCode: { in: ['122639', '118668', '118989', '119598', '119018'] } },
    select: {
      schemeCode: true,
      schemeName: true,
      aumCrores: true,
      turnoverRatio: true,
      portfolioStatus: true,
    },
    orderBy: { schemeCode: 'asc' }
  });

  console.log('=== VERIFIED DATABASE VALUES IN mf_tracker_v2 ===');
  console.table(funds);
}

main().catch(console.error).finally(() => prisma.$disconnect());
