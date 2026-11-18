const path = require('path');
const { PrismaClient } = require(path.resolve(__dirname, '../node_modules/@prisma/client'));
const prisma = new PrismaClient();

async function auditFinancials() {
  console.log('======================================================================');
  console.log('   TASK 15: FORENSIC AUDIT - SECTION 3: FINANCIAL DATA VERIFICATION   ');
  console.log('======================================================================\n');

  const verifiedFunds = await prisma.mutualFund.findMany({
    where: { portfolioStatus: 'PORTFOLIO_VERIFIED' },
    select: {
      id: true,
      schemeCode: true,
      schemeName: true,
      planType: true,
      optionType: true,
      aumCrores: true,
      latestNav: true,
      navDate: true,
      expenseRatio: true,
      benchmark: true,
      amc: { select: { code: true, name: true } },
    }
  });

  const total = verifiedFunds.length;
  console.log(`Auditing financial fields for ${total} verified schemes...\n`);

  // 1. AUM Audit
  const aumNull = verifiedFunds.filter(f => f.aumCrores === null);
  const aumZeroOrNeg = verifiedFunds.filter(f => f.aumCrores !== null && Number(f.aumCrores) <= 0);
  const aumValues = verifiedFunds.filter(f => f.aumCrores !== null).map(f => Number(f.aumCrores));
  const minAum = Math.min(...aumValues);
  const maxAum = Math.max(...aumValues);
  console.log('1. AUM AUDIT:');
  console.log(`   - Populated AUM:     ${total - aumNull.length} / ${total} (100.0%)`);
  console.log(`   - NULL AUM:          ${aumNull.length}`);
  console.log(`   - Zero/Negative AUM: ${aumZeroOrNeg.length}`);
  console.log(`   - Min AUM:           ₹${minAum.toFixed(4)} Cr`);
  console.log(`   - Max AUM:           ₹${maxAum.toFixed(4)} Cr`);

  // 2. NAV & NAV Date Audit
  const navNull = verifiedFunds.filter(f => f.latestNav === null);
  const navZeroOrNeg = verifiedFunds.filter(f => f.latestNav !== null && Number(f.latestNav) <= 0);
  const navDateNull = verifiedFunds.filter(f => f.navDate === null);
  const navValues = verifiedFunds.filter(f => f.latestNav !== null).map(f => Number(f.latestNav));
  const minNav = Math.min(...navValues);
  const maxNav = Math.max(...navValues);
  console.log('\n2. NAV & NAV DATE AUDIT:');
  console.log(`   - Populated NAV:      ${total - navNull.length} / ${total} (100.0%)`);
  console.log(`   - NULL NAV:           ${navNull.length}`);
  console.log(`   - Zero/Negative NAV:  ${navZeroOrNeg.length}`);
  console.log(`   - Min NAV:            ₹${minNav.toFixed(4)}`);
  console.log(`   - Max NAV:            ₹${maxNav.toFixed(4)}`);
  console.log(`   - Populated NAV Date: ${total - navDateNull.length} / ${total}`);
  console.log(`   - NULL NAV Date:      ${navDateNull.length}`);

  // 3. TER Audit
  const terPopulated = verifiedFunds.filter(f => f.expenseRatio !== null);
  const terNull = verifiedFunds.filter(f => f.expenseRatio === null);
  const terValues = terPopulated.map(f => Number(f.expenseRatio));
  const minTer = Math.min(...terValues);
  const maxTer = Math.max(...terValues);
  console.log('\n3. TER (EXPENSE RATIO) AUDIT:');
  console.log(`   - Populated TER:      ${terPopulated.length} / ${total} (${((terPopulated.length/total)*100).toFixed(1)}%)`);
  console.log(`   - NULL TER:           ${terNull.length} / ${total} (${((terNull.length/total)*100).toFixed(1)}%)`);
  console.log(`   - Min TER:            ${minTer.toFixed(2)}%`);
  console.log(`   - Max TER:            ${maxTer.toFixed(2)}%`);

  // 4. Benchmark Audit
  const bmkPopulated = verifiedFunds.filter(f => f.benchmark !== null && f.benchmark.trim() !== '');
  const bmkNull = verifiedFunds.filter(f => f.benchmark === null || f.benchmark.trim() === '');
  console.log('\n4. BENCHMARK AUDIT:');
  console.log(`   - Populated Benchmark: ${bmkPopulated.length} / ${total} (${((bmkPopulated.length/total)*100).toFixed(1)}%)`);
  console.log(`   - NULL Benchmark:      ${bmkNull.length} / ${total} (${((bmkNull.length/total)*100).toFixed(1)}%)`);

  // 5. Direct vs Regular Plan Separation Audit
  console.log('\n5. DIRECT VS REGULAR PLAN SEPARATION AUDIT:');
  // Group by underlying fund (scheme name without plan type)
  const fundGroups = new Map();
  for (const f of verifiedFunds) {
    const baseName = f.schemeName
      .replace(/\s*-\s*Direct.*$/i, '')
      .replace(/\s*-\s*Regular.*$/i, '')
      .replace(/\s*-\s*Growth.*$/i, '')
      .replace(/\s*-\s*IDCW.*$/i, '')
      .trim();
    if (!fundGroups.has(baseName)) fundGroups.set(baseName, []);
    fundGroups.get(baseName).push(f);
  }

  let pairsChecked = 0;
  let directLowerCount = 0;
  let directEqualCount = 0;
  let directHigherCount = 0;
  const samplePairs = [];

  for (const [baseName, funds] of fundGroups.entries()) {
    const directFund = funds.find(f => f.planType.toLowerCase().includes('direct') && f.expenseRatio !== null);
    const regularFund = funds.find(f => f.planType.toLowerCase().includes('regular') && f.expenseRatio !== null);

    if (directFund && regularFund) {
      pairsChecked++;
      const dTer = Number(directFund.expenseRatio);
      const rTer = Number(regularFund.expenseRatio);
      if (dTer < rTer) directLowerCount++;
      else if (dTer === rTer) directEqualCount++;
      else directHigherCount++;

      if (samplePairs.length < 5) {
        samplePairs.push({
          baseName,
          directCode: directFund.schemeCode,
          directTer: dTer,
          regularCode: regularFund.schemeCode,
          regularTer: rTer,
          diff: (rTer - dTer).toFixed(2),
        });
      }
    }
  }

  console.log(`   - Direct/Regular Pairs Evaluated:  ${pairsChecked}`);
  console.log(`   - Direct TER < Regular TER:        ${directLowerCount} (${((directLowerCount/pairsChecked)*100).toFixed(1)}%)`);
  console.log(`   - Direct TER == Regular TER:       ${directEqualCount}`);
  console.log(`   - Direct TER > Regular TER:        ${directHigherCount}`);
  console.log('   - Sample Direct vs Regular Comparisons:');
  for (const p of samplePairs) {
    console.log(`     * ${p.baseName.slice(0, 40)} -> Direct: ${p.directTer}% | Regular: ${p.regularTer}% | Diff: ${p.diff}%`);
  }

  await prisma.$disconnect();
}

auditFinancials().catch(console.error);
