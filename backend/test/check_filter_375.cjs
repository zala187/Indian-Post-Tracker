const { PrismaClient } = require('../node_modules/@prisma/client');
const prisma = new PrismaClient();

async function run() {
  // Let's check various counts in database
  // 1. Is there any combination of funds = 375?
  // Let's check all AMCs and their Direct/Regular or Growth/IDCW counts
  const amcs = await prisma.amc.findMany({
    include: {
      mutualFunds: {
        select: { id: true, schemeCode: true, planType: true, optionType: true, portfolioStatus: true }
      }
    }
  });

  console.log('Testing possible sources of 375:');

  // Check DSP Mutual Fund:
  // DSP has 361 funds. 161 verified, 200 unverified.
  // Axis has 397 funds. 83 direct growth, 94 regular growth, 220 other options. 397 - 22 = 375.
  // What about Axis?
  const axis = amcs.find(a => a.code === 'axis-mf');
  console.log('Axis funds breakdown: total =', axis.mutualFunds.length);

  // Check Kotak:
  // Kotak has 943.
  
  // Could 9691 be calculated from:
  // Total unverified in DB = 12633.
  // 12633 - 2782 = 9851.
  // What if someone did: 12633 - 1797 - something?
  // 12633 - 2942?
  // What about 10226?
  // 14430 - 4204 = 10226.
  // What about 9691?
  // Let's check: 9851 - 361 - 111 - 63 = 9316.
  // If someone typed 9691 instead of 9316:
  // Notice: 9691 vs 9316:
  // 9691: digits 9, 6, 9, 1
  // 9316: digits 9, 3, 1, 6!
  // Look at the digits: 9 3 1 6 vs 9 6 9 1!
  // Is 9691 a transposition or inversion of digits, or an arithmetic addition?
  // 9691 - 9316 = 375.
  
  // What if 375 comes from:
  // Are there any schemes with specific conditions that equal 375?
  const funds = await prisma.mutualFund.findMany({
    select: {
      id: true,
      schemeCode: true,
      schemeName: true,
      amcId: true,
      amc: { select: { code: true } },
      planType: true,
      optionType: true,
      portfolioStatus: true
    }
  });

  // Let's search across all possible filter combinations:
  // e.g. schemes where ... count === 375
  const filters = [
    { name: 'Direct in Tier 1', fn: f => f.planType === 'Direct' && isTier1(f.amc.code) },
    { name: 'Regular in Tier 1', fn: f => f.planType === 'Regular' && isTier1(f.amc.code) },
    { name: 'IDCW in Tier 1', fn: f => f.optionType === 'IDCW' && isTier1(f.amc.code) },
    { name: 'Growth in Tier 1', fn: f => f.optionType === 'Growth' && isTier1(f.amc.code) },
    { name: 'Direct Growth in Tier 1', fn: f => f.planType === 'Direct' && f.optionType === 'Growth' && isTier1(f.amc.code) },
  ];

  function isTier1(code) {
    const tier1Codes = [
      'mirae-mf', 'kotak-mf', 'axis-mf', 'franklin-templeton-mf', 'iti-mf',
      'aditya-birla-sun-life-mf', 'bandhan-mf', 'icici-prudential-mf', 'pgim-india-mf',
      'sundaram-mf', 'union-mf', 'uti-mf', 'bank-of-india-mf', 'bajaj-finserv-mf',
      'quant-mf', 'edelweiss-mf', 'lic-mf', 'jm-financial-mf', 'mahindra-manulife-mf',
      'invesco-mf', 'canara-robeco-mf', 'hsbc-mf'
    ];
    return tier1Codes.includes(code);
  }

  for (const filter of filters) {
    const matching = funds.filter(filter.fn);
    console.log(`${filter.name}: ${matching.length}`);
  }

  // What about Tier 1 Direct Growth funds sum?
  // Let's sum direct growth funds in Tier 1
  const t1DirectGrowth = amcs.filter(a => isTier1(a.code)).reduce((acc, a) => {
    return acc + a.mutualFunds.filter(f => (f.planType || '').includes('Direct') && (f.optionType || '').includes('Growth')).length;
  }, 0);
  console.log('Tier 1 Direct Growth sum:', t1DirectGrowth);

  // Let's check if 375 is:
  // Look at AMC ID 7 (axis-mf): Axis has 397 funds. Direct Growth: 83, Regular Growth: 94. 83 + 94 = 177.
  // Look at AMC ID 12 (dsp-mf): 361 funds (verified AMC, but has 200 unverified funds).
  // Look at AMC ID 16 (tata-mf): 407 funds (verified AMC, 190 unverified).
  // Look at AMC ID 2 (hdfc-mf): 579 funds.
  // What about 375?
  // Could 375 be:
  // Kotak (943) - HDFC (567) = 376?
  // What if 375 is a set of schemes?
  
  await prisma.$disconnect();
}
run().catch(console.error);
