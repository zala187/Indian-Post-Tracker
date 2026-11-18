const { PrismaClient } = require('../node_modules/@prisma/client');
const prisma = new PrismaClient({
  datasources: { db: { url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker_v2?schema=public' } }
});

async function analyzeSecurities() {
  const demoFundIds = [3, 4, 5, 6];
  const liveFundIds = [1, 2, 7, 8, 9];

  // Get all holdings of demo funds
  const demoHoldings = await prisma.fundHolding.findMany({
    where: { mutualFundId: { in: demoFundIds } },
    include: { security: true, mutualFund: true }
  });

  console.log(`Demo holdings count: ${demoHoldings.length}`);

  // Distinct security IDs in demo holdings
  const demoSecurityIds = [...new Set(demoHoldings.map(h => h.securityId))];
  console.log(`Unique securities referenced in demo holdings: ${demoSecurityIds.length}`);

  // Check how many of these securities are referenced by live funds
  const liveHoldingsWithDemoSec = await prisma.fundHolding.findMany({
    where: {
      mutualFundId: { in: liveFundIds },
      securityId: { in: demoSecurityIds }
    },
    include: { security: true, mutualFund: true }
  });

  const sharedSecurityIds = new Set(liveHoldingsWithDemoSec.map(h => h.securityId));
  console.log(`Shared securities referenced by BOTH demo and live funds: ${sharedSecurityIds.size}`);

  const exclusiveDemoSecIds = demoSecurityIds.filter(id => !sharedSecurityIds.has(id));
  console.log(`Exclusively demo securities (candidates for deletion): ${exclusiveDemoSecIds.length}`);

  console.log('\n--- Shared Securities (MUST BE PRESERVED) ---');
  for (const secId of sharedSecurityIds) {
    const sec = await prisma.security.findUnique({ where: { id: secId } });
    const holdingFunds = await prisma.fundHolding.findMany({
      where: { securityId: secId },
      include: { mutualFund: true }
    });
    console.log(`Sec ID ${secId}: ${sec.name} (${sec.isin}) - Referenced by ${holdingFunds.length} funds: ${holdingFunds.map(h => h.mutualFund.schemeCode).join(', ')}`);
  }

  console.log('\n--- Exclusively Demo Securities (TO BE SAFELY DELETED) ---');
  for (const secId of exclusiveDemoSecIds) {
    const sec = await prisma.security.findUnique({ where: { id: secId } });
    console.log(`Sec ID ${secId}: ${sec.name} (${sec.isin}) | Asset: ${sec.assetType}`);
  }

  await prisma.$disconnect();
}

analyzeSecurities().catch(console.error);
