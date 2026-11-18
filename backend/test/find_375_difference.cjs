const fs = require('fs');
const { PrismaClient } = require('../node_modules/@prisma/client');
const prisma = new PrismaClient();

async function run() {
  // Let's check all mutual funds in the database
  const allFunds = await prisma.mutualFund.findMany({
    select: {
      id: true,
      schemeCode: true,
      schemeName: true,
      amcId: true,
      portfolioStatus: true,
      planType: true,
      optionType: true,
      amc: {
        select: { id: true, code: true, name: true }
      }
    }
  });

  console.log(`Total funds: ${allFunds.length}`);
  
  // Let's find any group of funds whose count is 375
  // Check by amcId
  const byAmc = {};
  allFunds.forEach(f => {
    byAmc[f.amc.code] = (byAmc[f.amc.code] || 0) + 1;
  });

  // Check if any fund category or status or plan type count is 375
  const byPlan = {};
  allFunds.forEach(f => {
    byPlan[f.planType || 'NULL'] = (byPlan[f.planType || 'NULL'] || 0) + 1;
  });
  console.log('By PlanType:', byPlan);

  const byOption = {};
  allFunds.forEach(f => {
    byOption[f.optionType || 'NULL'] = (byOption[f.optionType || 'NULL'] || 0) + 1;
  });
  console.log('By OptionType:', byOption);

  // Check in unverified funds only
  const unverifiedFunds = allFunds.filter(f => f.portfolioStatus !== 'PORTFOLIO_VERIFIED');
  console.log(`Total unverified funds: ${unverifiedFunds.length}`);

  // Check unverified funds by AMC
  const unverifiedByAmc = {};
  unverifiedFunds.forEach(f => {
    unverifiedByAmc[f.amc.code] = (unverifiedByAmc[f.amc.code] || 0) + 1;
  });

  // Is there any difference between 9691 and 9316?
  // Let's check: 9691 - 9316 = 375.
  // Could 375 be:
  // Did someone sum:
  // 2511 + 1373 + 943 + 435 + 421 + 397 + 321 + 312 + 284 + 282 + 277 + 249 + 220 + 199 + 178 + 151 + 145 + 144 + 130 + 122 + 114 + 108 = 9316.
  // What if an AMC was double counted or another AMC was added?
  // E.g. what if DSP (361) + something (14) = 375?
  // What if Axis (397) - 22 = 375?
  // What if 375 was a manual transcription / arithmetic error during report writing?
  console.log('Is 375 an exact combination of any AMC counts?');
  const amcEntries = Object.entries(byAmc);
  for (const [c, cnt] of amcEntries) {
    if (cnt === 375) console.log(`AMC ${c} has 375`);
  }

  // Let's check the 2782 non-primary schemes in the 15 verified AMCs:
  console.log('\nBreakdown of 2782 unverified schemes across the 15 verified AMCs:');
  const verifiedAmcCodes = [
    'ppfas-mf', 'hdfc-mf', 'nippon-mf', 'sbi-mf', 'dsp-mf', 'tata-mf',
    'quantum-mf', 'capitalmind-mf', 'motilal-oswal-mf', 'baroda-bnp-paribas-mf',
    'groww-mf', 'samco-mf', 'helios-mf', 'zerodha-case-mf', 'monarch-mf'
  ];
  let sum15Unverified = 0;
  for (const code of verifiedAmcCodes) {
    const uvCount = unverifiedByAmc[code] || 0;
    sum15Unverified += uvCount;
    console.log(`  ${code}: ${uvCount}`);
  }
  console.log(`Total unverified in 15 AMCs: ${sum15Unverified}`);

  await prisma.$disconnect();
}
run().catch(console.error);
