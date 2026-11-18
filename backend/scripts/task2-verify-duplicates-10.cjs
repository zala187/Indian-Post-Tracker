const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const codes = [
    '147481', '143269', '148958', '119727', '119721',
    '118778', '118650', '118759', '119133', '141808'
  ];

  for (const code of codes) {
    const fund = await prisma.mutualFund.findUnique({
      where: { schemeCode: code },
      include: {
        holdings: { include: { security: true } }
      }
    });

    const isinCounts = {};
    fund.holdings.forEach(h => {
      isinCounts[h.security.isin] = (isinCounts[h.security.isin] || 0) + 1;
    });

    const duplicates = Object.entries(isinCounts).filter(([isin, count]) => count > 1);
    console.log(`Scheme ${code} (${fund.schemeName}): holdings=${fund.holdings.length}, uniqueISINs=${Object.keys(isinCounts).length}, duplicates=${duplicates.length}`);
    if (duplicates.length > 0) {
      console.error('DUPLICATES DETECTED:', duplicates);
    }
  }
}

main().catch(console.error).finally(() => prisma.$disconnect());
