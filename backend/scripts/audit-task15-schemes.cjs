const path = require('path');
const { PrismaClient } = require(path.resolve(__dirname, '../node_modules/@prisma/client'));
const prisma = new PrismaClient();

async function auditSchemes() {
  console.log('======================================================================');
  console.log('   TASK 15: FORENSIC AUDIT - SECTION 1: SCHEME VERIFICATION           ');
  console.log('======================================================================\n');

  const totalSchemes = await prisma.mutualFund.count();
  const verifiedSchemes = await prisma.mutualFund.findMany({
    where: { portfolioStatus: 'PORTFOLIO_VERIFIED' },
    include: { amc: true },
    orderBy: { id: 'asc' }
  });

  console.log(`Total Mutual Fund records in DB: ${totalSchemes}`);
  console.log(`Total PORTFOLIO_VERIFIED schemes: ${verifiedSchemes.length}`);

  // Check unique scheme codes
  const schemeCodeSet = new Set();
  const duplicateCodes = [];
  for (const s of verifiedSchemes) {
    if (schemeCodeSet.has(s.schemeCode)) {
      duplicateCodes.push(s.schemeCode);
    }
    schemeCodeSet.add(s.schemeCode);
  }
  console.log(`Unique scheme codes: ${schemeCodeSet.size} | Duplicates: ${duplicateCodes.length}`);

  // Check ISINs: populated vs null vs duplicate
  const isinMap = new Map(); // isin -> [schemeCodes]
  let nullIsinCount = 0;
  for (const s of verifiedSchemes) {
    if (!s.isin) {
      nullIsinCount++;
    } else {
      if (!isinMap.has(s.isin)) isinMap.set(s.isin, []);
      isinMap.get(s.isin).push(s.schemeCode);
    }
  }

  const duplicateIsins = Array.from(isinMap.entries()).filter(([isin, codes]) => codes.length > 1);
  console.log(`Verified schemes with ISIN populated: ${verifiedSchemes.length - nullIsinCount}`);
  console.log(`Verified schemes with ISIN NULL: ${nullIsinCount}`);
  console.log(`Unique ISINs among verified schemes: ${isinMap.size}`);
  console.log(`ISINs mapped to multiple verified schemes: ${duplicateIsins.length}`);
  if (duplicateIsins.length > 0) {
    console.log('Sample shared ISINs:');
    for (const [isin, codes] of duplicateIsins.slice(0, 5)) {
      console.log(`  - ${isin} shared by schemes: ${codes.join(', ')}`);
    }
  }

  // AMC Distribution
  console.log('\nVerified schemes by AMC:');
  const byAmc = {};
  for (const s of verifiedSchemes) {
    const code = s.amc.code;
    if (!byAmc[code]) byAmc[code] = { name: s.amc.name, count: 0 };
    byAmc[code].count++;
  }
  for (const [code, info] of Object.entries(byAmc).sort((a,b) => b[1].count - a[1].count)) {
    console.log(`  - ${info.name.padEnd(50)} [${code}]: ${info.count}`);
  }

  // Check Plan & Option Breakdown
  console.log('\nPlan Type & Option Type Breakdown:');
  const planOptionMap = {};
  for (const s of verifiedSchemes) {
    const key = `${s.planType || 'NULL'} | ${s.optionType || 'NULL'}`;
    planOptionMap[key] = (planOptionMap[key] || 0) + 1;
  }
  for (const [k, count] of Object.entries(planOptionMap)) {
    console.log(`  - ${k.padEnd(30)}: ${count}`);
  }

  // Check Demo / Seed indicators
  console.log('\nDemo / Seed / Placeholder Check:');
  const demoSchemes = verifiedSchemes.filter(s => 
    /demo|seed|test|sample|fixture/i.test(s.schemeName) || 
    /demo|seed|test|sample/i.test(s.schemeCode)
  );
  console.log(`  - Schemes with demo/seed/fixture text in name/code: ${demoSchemes.length}`);

  await prisma.$disconnect();
}

auditSchemes().catch(console.error);
