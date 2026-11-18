const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function fixMisclassifiedIneSecurities() {
  console.log('Fixing misclassified INE securities with MUTUAL_FUND_UNIT -> EQUITY...');

  const misclassified = await prisma.security.findMany({
    where: {
      isin: { startsWith: 'INE' },
      assetType: 'MUTUAL_FUND_UNIT',
    }
  });

  console.log(`Found ${misclassified.length} INE securities erroneously set to MUTUAL_FUND_UNIT.`);

  const updateRes = await prisma.security.updateMany({
    where: {
      isin: { startsWith: 'INE' },
      assetType: 'MUTUAL_FUND_UNIT',
    },
    data: {
      assetType: 'EQUITY',
    }
  });

  console.log(`Updated ${updateRes.count} securities to EQUITY.`);

  // Also check Nippon Growth holdings
  const nipponGrowth = await prisma.mutualFund.findUnique({
    where: { schemeCode: '118668' },
    include: {
      holdings: {
        include: { security: true }
      }
    }
  });

  const breakdown = {};
  for (const h of nipponGrowth.holdings) {
    breakdown[h.security.assetType] = (breakdown[h.security.assetType] || 0) + 1;
  }
  console.log('Nippon Growth holdings breakdown after fix:', breakdown);

  await prisma.$disconnect();
}

fixMisclassifiedIneSecurities().catch(console.error);
