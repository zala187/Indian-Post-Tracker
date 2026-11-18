const { getFundById } = require('../backend/src/services/fundService.js');
const { PrismaClient } = require('../backend/node_modules/@prisma/client');
const prisma = new PrismaClient();

async function auditBarodaAum() {
  console.log('======================================================================');
  console.log('            TASK 25A - SECTION 4: BARODA AUM REGRESSION AUDIT         ');
  console.log('======================================================================\n');

  const barodaCodes = ['148474', '148471', '148472', '148475'];
  const results = [];

  for (const code of barodaCodes) {
    const dbFund = await prisma.mutualFund.findUnique({
      where: { schemeCode: code },
      include: {
        amc: { select: { code: true, name: true } },
        holdings: true
      }
    });

    if (!dbFund) {
      console.log(`Scheme ${code}: NOT FOUND IN DB`);
      continue;
    }

    const apiResult = await getFundById(dbFund.id);
    const f = apiResult.fund;

    results.push({
      schemeCode: dbFund.schemeCode,
      schemeName: dbFund.schemeName,
      planType: dbFund.planType,
      optionType: dbFund.optionType,
      rawDbAum: dbFund.aumCrores !== null ? Number(dbFund.aumCrores) : null,
      familyAumCrores: f.familyAumCrores,
      planAumCrores: f.planAumCrores,
      portfolioMarketValueCrores: f.portfolioMarketValueCrores,
      isOptionAumDisclosed: f.isOptionAumDisclosed,
      holdingsCount: dbFund.holdings.length
    });
  }

  console.table(results);

  console.log('\n--- VERIFICATION OF TASK 23 / 23A / 23B RULES ---');
  let allPass = true;
  for (const r of results) {
    const isDirectGrowth = r.schemeCode === '148474';
    console.log(`\nChecking Scheme ${r.schemeCode} (${r.planType} - ${r.optionType}):`);
    
    // Check 1: familyAumCrores must be 1762.3672 for all 4
    if (r.familyAumCrores === 1762.3672) {
      console.log(`  ✓ familyAumCrores is exactly 1762.3672`);
    } else {
      console.log(`  ✗ FAIL: familyAumCrores is ${r.familyAumCrores}, expected 1762.3672`);
      allPass = false;
    }

    // Check 2: planAumCrores must be null for all 4 (since option-level AUM is not independently disclosed)
    if (r.planAumCrores === null) {
      console.log(`  ✓ planAumCrores is strictly null (no option AUM fabricated)`);
    } else {
      console.log(`  ✗ FAIL: planAumCrores is ${r.planAumCrores}, expected null`);
      allPass = false;
    }

    // Check 3: isOptionAumDisclosed must be false
    if (r.isOptionAumDisclosed === false) {
      console.log(`  ✓ isOptionAumDisclosed is false`);
    } else {
      console.log(`  ✗ FAIL: isOptionAumDisclosed is ${r.isOptionAumDisclosed}, expected false`);
      allPass = false;
    }

    // Check 4: portfolioMarketValueCrores must be 1762.3672
    if (r.portfolioMarketValueCrores === 1762.3672) {
      console.log(`  ✓ portfolioMarketValueCrores is 1762.3672`);
    } else {
      console.log(`  ✗ FAIL: portfolioMarketValueCrores is ${r.portfolioMarketValueCrores}`);
      allPass = false;
    }

    // Check 5: holdings count must be 56
    if (r.holdingsCount === 56) {
      console.log(`  ✓ holdings count is exactly 56`);
    } else {
      console.log(`  ✗ FAIL: holdings count is ${r.holdingsCount}, expected 56`);
      allPass = false;
    }
  }

  console.log(`\nTask 23 AUM Semantics Regression Result: ${allPass ? 'ALL CHECKS PASSED' : 'FAILED'}`);
}

auditBarodaAum().catch(console.error).finally(() => prisma.$disconnect());
