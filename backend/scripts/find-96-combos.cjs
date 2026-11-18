const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient({
  datasources: {
    db: {
      url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker_v2?schema=public'
    }
  }
});

async function main() {
  console.log('=== FINDING EXACT 96-HOLDING DELTA AMONG 25 HISTORICAL FUNDS ===\n');

  // Let's get the 25 funds
  const preTask4Codes = [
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

  // Current holdings in DB:
  // Note: 118692 has 33 now (was 32 before Task 4)
  // Let's get the pre-Task 4 count for each of the 25 funds:
  const preTask4Counts = {};
  for (const f of funds) {
    if (f.schemeCode === '118692') {
      preTask4Counts[f.schemeCode] = 32; // before task 4 fix
    } else {
      preTask4Counts[f.schemeCode] = f.holdings.length;
    }
  }

  const sumPreTask4_25 = Object.values(preTask4Counts).reduce((a, b) => a + b, 0);
  console.log(`Pre-Task 4 sum of 25 funds: ${sumPreTask4_25}`);
  console.log(`Target historical sum: 1784`);
  console.log(`Exact Delta to explain: ${sumPreTask4_25 - 1784} holdings (= 96)\n`);

  // Let's check which funds had different log counts in syncLogs:
  for (const f of funds) {
    const logs = f.syncLogs;
    const distinctCounts = [...new Set(logs.map(l => l.recordsProcessed))].filter(n => n > 0);
    if (distinctCounts.length > 1) {
      console.log(`[${f.schemeCode}] ${f.schemeName}: Pre-Task 4 = ${preTask4Counts[f.schemeCode]}, Distinct log records: ${distinctCounts.join(', ')}`);
      logs.forEach(l => {
        if (l.recordsProcessed > 0) {
          console.log(`    Log ${l.id}: ${l.recordsProcessed} recs | ${l.status} | ${l.startedAt?.toISOString()} | ${l.source?.slice(0, 35)}`);
        }
      });
    }
  }

  // Let's also check if 1784 was the sum of 25 funds where some funds had earlier counts:
  // e.g.:
  // 118989: 49 vs 81 (delta = 32)
  // 118668: 101 vs 104 (delta = 3)
  // 118678: 90 vs 91 (delta = 1)
  // What about 122639? 9 vs 102 (delta = 93)? 93 + 3 = 96!!
  // WAIT! LOOK AT THAT:
  // If 122639 had 9 (or wait, did another fund have delta?):
  // Let's check 96 = 32 + ... or what?
  // Let's test all possible combinations of (preTask4Count - logCount) that sum to 96!

  console.log('\n--- Finding subset of fund adjustments whose deltas sum to 96 ---');
  const fundDeltas = [];
  for (const f of funds) {
    const current = preTask4Counts[f.schemeCode];
    const pastCounts = [...new Set(f.syncLogs.map(l => l.recordsProcessed))].filter(n => n > 0 && n !== current);
    for (const past of pastCounts) {
      fundDeltas.push({
        schemeCode: f.schemeCode,
        schemeName: f.schemeName,
        old: past,
        new: current,
        delta: current - past
      });
    }
  }
  console.log('Available historical transitions:');
  console.table(fundDeltas);

  await prisma.$disconnect();
}

main().catch(console.error);
