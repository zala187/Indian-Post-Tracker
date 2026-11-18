const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const funds = await prisma.mutualFund.findMany({
    where: {
      schemeCode: {
        in: [
          // Task 1 (5 funds)
          '122639', '118668', '118989', '119598', '119018',
          // Task 2 (10 funds)
          '147481', '143269', '148958', '119727', '119721',
          '118778', '118650', '118759', '119133', '141808'
        ]
      }
    },
    include: {
      _count: { select: { holdings: true } },
      amc: true
    },
    orderBy: { schemeCode: 'asc' }
  });

  console.log(`Total complete funds: ${funds.length}`);
  let totalHoldings = 0;
  for (const f of funds) {
    totalHoldings += f._count.holdings;
    console.log(`${f.schemeCode} | ${f.amc.code.padEnd(10)} | Holdings: ${String(f._count.holdings).padStart(4)} | ₹${String(f.aumCrores).padStart(12)} Cr | TER: ${f.expenseRatio}% | ${f.schemeName}`);
  }
  console.log(`\nTotal verified holdings across 15 schemes: ${totalHoldings}`);
}

main().catch(console.error).finally(() => prisma.$disconnect());
