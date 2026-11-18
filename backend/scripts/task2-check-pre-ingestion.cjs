const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const codes = ['147481', '143269', '148958', '119727', '119721', '118778', '118650', '118759', '119133', '141808'];
  
  const funds = await prisma.mutualFund.findMany({
    where: { schemeCode: { in: codes } },
    include: {
      _count: { select: { holdings: true, syncLogs: true } }
    }
  });

  console.log('=== BEFORE INGESTION: 10 SCHEMES IN mf_tracker_v2 ===');
  console.log(`Found ${funds.length} of 10 schemes in database:`);
  for (const f of funds) {
    console.log(`- Code ${f.schemeCode}: ${f.schemeName} | Status=${f.portfolioStatus} | AUM=${f.aumCrores} | TER=${f.expenseRatio} | Holdings=${f._count.holdings}`);
  }
}

main().catch(console.error).finally(() => prisma.$disconnect());
