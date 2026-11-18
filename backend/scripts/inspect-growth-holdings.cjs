const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function inspectNipponGrowth() {
  const fund = await prisma.mutualFund.findUnique({
    where: { schemeCode: '118668' },
    include: {
      holdings: {
        include: { security: true }
      }
    }
  });

  console.log(`Nippon Growth has ${fund.holdings.length} holdings:`);
  const typeCounts = {};
  for (const h of fund.holdings) {
    typeCounts[h.security.assetType] = (typeCounts[h.security.assetType] || 0) + 1;
    if (h.security.assetType !== 'EQUITY' && h.security.assetType !== 'CASH_EQUIVALENT') {
      console.log(`  Non-equity/cash holding: [${h.security.assetType}] ${h.security.isin} - ${h.security.name}`);
    }
  }
  console.log('Breakdown:', typeCounts);
  await prisma.$disconnect();
}

inspectNipponGrowth().catch(console.error);
