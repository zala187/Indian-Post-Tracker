const { PrismaClient } = require('../node_modules/@prisma/client');
const prisma = new PrismaClient();

async function run() {
  console.log('--- EXHAUSTIVE RECONCILIATION SEARCH ---');

  // 1. Let's check all 14,430 schemes in database
  const countAll = await prisma.mutualFund.count();
  const countVerified = await prisma.mutualFund.count({ where: { portfolioStatus: 'PORTFOLIO_VERIFIED' } });
  const countUnverified = await prisma.mutualFund.count({ where: { portfolioStatus: { not: 'PORTFOLIO_VERIFIED' } } });
  
  console.log(`Total: ${countAll}, Verified: ${countVerified}, Unverified: ${countUnverified}`);

  // 2. Check the 41 unverified AMCs
  const amcs = await prisma.amc.findMany({
    include: {
      mutualFunds: {
        select: { id: true, schemeCode: true, portfolioStatus: true, planType: true, optionType: true }
      }
    }
  });

  const verifiedAmcs = amcs.filter(a => a.mutualFunds.some(f => f.portfolioStatus === 'PORTFOLIO_VERIFIED'));
  const unverifiedAmcs = amcs.filter(a => !a.mutualFunds.some(f => f.portfolioStatus === 'PORTFOLIO_VERIFIED'));

  console.log(`Verified AMCs count: ${verifiedAmcs.length}`);
  console.log(`Unverified AMCs count: ${unverifiedAmcs.length}`);

  const totalFundsIn41 = unverifiedAmcs.reduce((acc, a) => acc + a.mutualFunds.length, 0);
  console.log(`Total funds in 41 AMCs: ${totalFundsIn41}`);

  const totalVerifiedFundsIn15 = verifiedAmcs.reduce((acc, a) => acc + a.mutualFunds.filter(f => f.portfolioStatus === 'PORTFOLIO_VERIFIED').length, 0);
  console.log(`Total verified funds in 15 AMCs: ${totalVerifiedFundsIn15}`);

  const totalUnverifiedFundsIn15 = verifiedAmcs.reduce((acc, a) => acc + a.mutualFunds.filter(f => f.portfolioStatus !== 'PORTFOLIO_VERIFIED').length, 0);
  console.log(`Total unverified funds in 15 AMCs: ${totalUnverifiedFundsIn15}`);

  console.log(`Sum: ${totalFundsIn41} (in 41 AMCs) + ${totalUnverifiedFundsIn15} (unverified in 15 AMCs) = ${totalFundsIn41 + totalUnverifiedFundsIn15} (should be 12633)`);
  console.log(`Sum: ${totalFundsIn41 + totalUnverifiedFundsIn15} + ${totalVerifiedFundsIn15} (verified in 15 AMCs) = ${totalFundsIn41 + totalUnverifiedFundsIn15 + totalVerifiedFundsIn15} (should be 14430)`);

  // 3. Now let's check:
  // In the report, the table had:
  // Tier 1: 22 AMCs -> sum = 9,316
  // Tier 2: 8 AMCs -> sum = 361
  // Tier 3: 7 AMCs -> sum = 111
  // Tier 4: 4 AMCs -> sum = 63
  // Sum = 9,316 + 361 + 111 + 63 = 9,851.
  
  // BUT the prose text in the report had:
  // "Phase 1: Tier 1 Expansion — High Priority / High Impact (22 AMCs, 9,691 Schemes)"
  // Where did 9,691 come from?
  // Let's check: 9,691 - 9,316 = 375.
  // Did any combination of funds in the 15 verified AMCs equal 375?
  // Let's check combinations of unverified funds in the 15 AMCs:
  // uv counts in the 15 AMCs:
  // ppfas: 10
  // hdfc: 567
  // nippon: 1316
  // sbi: 218
  // dsp: 200
  // tata: 190
  // quantum: 0
  // capitalmind: 10
  // motilal: 216
  // baroda: 15
  // groww: 8
  // samco: 0
  // helios: 16
  // zerodha: 16
  // monarch: 0
  
  // Let's test all possible subsets of uv counts:
  const uvList = [
    { name: 'ppfas', count: 10 },
    { name: 'hdfc', count: 567 },
    { name: 'nippon', count: 1316 },
    { name: 'sbi', count: 218 },
    { name: 'dsp', count: 200 },
    { name: 'tata', count: 190 },
    { name: 'quantum', count: 0 },
    { name: 'capitalmind', count: 10 },
    { name: 'motilal', count: 216 },
    { name: 'baroda', count: 15 },
    { name: 'groww', count: 8 },
    { name: 'samco', count: 0 },
    { name: 'helios', count: 16 },
    { name: 'zerodha', count: 16 },
    { name: 'monarch', count: 0 },
  ];

  console.log('\nSearching subsets of 15 AMCs unverified counts summing to 375:');
  const n = uvList.length;
  let foundSubset = false;
  for (let mask = 1; mask < (1 << n); mask++) {
    let sum = 0;
    const subset = [];
    for (let i = 0; i < n; i++) {
      if (mask & (1 << i)) {
        sum += uvList[i].count;
        subset.push(uvList[i]);
      }
    }
    if (sum === 375) {
      console.log('FOUND SUBSET:', subset.map(s => `${s.name} (${s.count})`).join(' + '), '= 375');
      foundSubset = true;
    }
  }
  if (!foundSubset) {
    console.log('No subset of unverified counts in 15 AMCs sums to 375.');
  }

  // What about total counts of any AMCs summing to 375?
  console.log('\nSearching subsets of ALL 56 AMCs total fund counts summing to 375:');
  const allCounts = amcs.map(a => ({ code: a.code, count: a.mutualFunds.length }));
  for (let i = 0; i < allCounts.length; i++) {
    for (let j = i + 1; j < allCounts.length; j++) {
      if (allCounts[i].count + allCounts[j].count === 375) {
        console.log(`Pair: ${allCounts[i].code} (${allCounts[i].count}) + ${allCounts[j].code} (${allCounts[j].count}) = 375`);
      }
      for (let k = j + 1; k < allCounts.length; k++) {
        if (allCounts[i].count + allCounts[j].count + allCounts[k].count === 375) {
          console.log(`Triplet: ${allCounts[i].code} (${allCounts[i].count}) + ${allCounts[j].code} (${allCounts[j].count}) + ${allCounts[k].count} (${allCounts[k].count}) = 375`);
        }
      }
    }
  }

  await prisma.$disconnect();
}
run().catch(console.error);
