const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function inspectWeights() {
  const funds = await prisma.mutualFund.findMany({
    where: { schemeCode: { in: ['154320', '154323', '153821', '153852'] } },
    include: {
      holdings: true,
    }
  });

  for (const f of funds) {
    const totalWeight = f.holdings.reduce((sum, h) => sum + Number(h.percentageOfNav), 0);
    console.log(`Scheme ${f.schemeCode} (${f.schemeName}): ${f.holdings.length} holdings | Total Weight: ${totalWeight.toFixed(2)}% | AUM: ${f.aumCrores}`);
  }

  await prisma.$disconnect();
}

inspectWeights().catch(console.error);
