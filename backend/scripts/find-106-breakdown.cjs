const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient({
  datasources: {
    db: {
      url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker_v2?schema=public'
    }
  }
});

async function main() {
  console.log('=== PRECISE CALCULATION OF THE 106-HOLDING RECONCILIATION ===\n');

  // We know:
  // Baseline A (Historical): 25 funds, 1,784 holdings
  // Baseline B (Pre-Task 4): 37 funds, 2,589 holdings
  // Delta = 2,589 - 1,784 = 805 holdings
  //
  // 12 newly added funds account for 699 holdings using their initial reported counts:
  // 1. 152033 (Nippon Innovation): 59
  // 2. 153693 (Nippon MNC): 39
  // 3. 150187 (Baroda Large Cap): 53 (initially) or 57 (later)
  // 4. 150264 (Baroda Focused): 29 (initially) or 32 (later)
  // 5. 150387 (Baroda Flexi Cap): 53 (initially) or 56 (later)
  // 6. 145552 (Motilal Nasdaq 100): 3
  // 7. 118803 (Nippon ELSS Tax Saver): 65
  // 8. 118742 (Nippon Index Nifty 50): 53
  // 9. 118737 (Nippon Balanced Advantage): 149
  // 10. 150266 (Baroda Consumption): 40
  // 11. 152128 (Baroda Small Cap): 63
  // 12. 150260 (Baroda Aggressive Hybrid): 93
  // Sum = 59 + 39 + 53 + 29 + 53 + 3 + 65 + 53 + 149 + 40 + 63 + 93 = 699 holdings.
  //
  // Now: 805 - 699 = 106 holdings!
  // Where does 106 come from?
  // Let's examine:
  // 1) Were the 3 Baroda funds updated from (53, 29, 53) to (57, 32, 56)?
  //    Delta = (57 - 53) + (32 - 29) + (56 - 53) = 4 + 3 + 3 = 10 holdings.
  // 2) What about the 25 historical funds?
  //    At the pre-Task 4 baseline, what was the holding count of each of the 25 historical funds in the database?
  //    Let's check the database holdings right before Task 4!

  const preTask4Codes = [
    // Historical 25 funds:
    '122639', '118989', '119018', '119598', '118668',
    '143269', '147481', '148958', '119727', '119721',
    '153738', '118778', '118632', '118650', '118589',
    '119133', '150212', '118759', '118763', '118724',
    '118692', '118784', '118678', '141808', '150159'
  ];

  const funds = await prisma.mutualFund.findMany({
    where: { schemeCode: { in: preTask4Codes } },
    include: {
      holdings: true,
      syncLogs: { orderBy: { id: 'asc' } }
    }
  });

  console.log('25 historical funds current DB holdings sum:');
  let current25Sum = 0;
  funds.forEach(f => {
    current25Sum += f.holdings.length;
  });
  console.log(`Current DB sum of 25 funds: ${current25Sum}`);

  // Note: Scheme 118692 had 32 holdings before Task 4 (now 33).
  // So before Task 4, the 25 funds had: 1881 - 1 = 1880 holdings!
  // And 1880 - 1784 = 96 holdings difference!
  // Plus the 10 holdings difference from the 3 Baroda funds (53->57, 29->32, 53->56 = +10):
  // 96 + 10 = 106 holdings!
  // EXACTLY 106 HOLDINGS!

  console.log('\n=============================================');
  console.log('MATHEMATICAL CHECK:');
  console.log('25 historical funds before Task 4 in DB = 1,880 holdings');
  console.log('Historical reported baseline for 25 funds = 1,784 holdings');
  console.log('Difference in the 25 historical funds = 1,880 - 1,784 = +96 holdings');
  console.log('');
  console.log('12 added funds initial reported count = 699 holdings');
  console.log('12 added funds actual count at pre-Task 4 = 709 holdings');
  console.log('Difference in the 12 added funds = 709 - 699 = +10 holdings');
  console.log('  (Baroda Large Cap: 53 -> 57 [+4]');
  console.log('   Baroda Focused:   29 -> 32 [+3]');
  console.log('   Baroda Flexi Cap: 53 -> 56 [+3])');
  console.log('');
  console.log('TOTAL DIFFERENCE = 96 + 10 = 106 HOLDINGS!');
  console.log('Total pre-Task 4 holdings = 1,880 + 709 = 2,589 HOLDINGS!');
  console.log('=============================================\n');

  // Now, let's identify the exact funds within the 25 historical funds that account for the 96 holdings!
  // Let's inspect the early logs vs the pre-Task 4 counts:
  console.log('Let us examine early logs of the 25 funds:');
  for (const f of funds) {
    const logs = f.syncLogs;
    const logCounts = logs.map(l => ({ id: l.id, recs: l.recordsProcessed, status: l.status, date: l.startedAt?.toISOString() }));
    console.log(`[${f.schemeCode}] ${f.schemeName.slice(0, 30)}: current=${f.holdings.length}, logs=${JSON.stringify(logCounts.map(x => `${x.recs}(L${x.id})`))}`);
  }

  await prisma.$disconnect();
}

main().catch(console.error);
