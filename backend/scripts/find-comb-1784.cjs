const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient({
  datasources: {
    db: {
      url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker_v2?schema=public'
    }
  }
});

async function main() {
  // Let's inspect all sync logs in DB to see if any report or batch logged 1784
  const logs = await prisma.batchSyncLog.findMany();
  console.log(`Total sync logs: ${logs.length}`);

  // Check all mutual funds and their holdings count
  const allFunds = await prisma.mutualFund.findMany({
    where: { portfolioStatus: 'PORTFOLIO_VERIFIED' },
    include: { holdings: true }
  });

  console.log(`Total verified funds: ${allFunds.length}`);

  // Let's check combinations of 25 funds from the 37 pre-Task 4 funds whose holdings sum to 1784
  const task4Codes = [
    '153064', '153060', '152389', '152392', '118585', '118701', '118791',
    '151755', '152329', '152470', '152697', '152810', '150206', '150251',
    '119354', '145396', '149141', '152254', '119135', '152431'
  ];
  const preTask4 = allFunds.filter(f => !task4Codes.includes(f.schemeCode));
  console.log(`Pre-Task 4 funds: ${preTask4.length}`);

  // Also check if any combination of 25 funds out of 37 sums to 1784
  function findCombinations(arr, k, target) {
    const results = [];
    function helper(start, combo, currentSum) {
      if (combo.length === k) {
        if (currentSum === target) results.push([...combo]);
        return;
      }
      for (let i = start; i < arr.length; i++) {
        const nextSum = currentSum + arr[i].holdings.length;
        if (nextSum + (k - 1 - combo.length) * 3 > target) {
          // pruning if even min items exceed target (not necessarily monotonic, but holdings > 0)
        }
        combo.push(arr[i]);
        helper(i + 1, combo, nextSum);
        combo.pop();
      }
    }
    helper(0, [], 0);
    return results;
  }

  const matches = findCombinations(preTask4, 25, 1784);
  console.log(`Combinations of 25 funds summing to 1784: ${matches.length}`);
  if (matches.length > 0) {
    console.log('Match 1 funds:');
    matches[0].forEach(f => console.log(`  [${f.schemeCode}] ${f.schemeName}: ${f.holdings.length}`));
    const excluded = preTask4.filter(f => !matches[0].some(m => m.id === f.id));
    console.log('Excluded 12 funds:');
    excluded.forEach(f => console.log(`  [${f.schemeCode}] ${f.schemeName}: ${f.holdings.length}`));
  }

  await prisma.$disconnect();
}

main().catch(console.error);
