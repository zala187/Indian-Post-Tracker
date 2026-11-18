const path = require('path');
const { PrismaClient } = require(path.resolve(__dirname, '../node_modules/@prisma/client'));
const prisma = new PrismaClient();

async function auditCompletePackages() {
  console.log('======================================================================');
  console.log('   TASK 15: FORENSIC AUDIT - SECTION 5: COMPLETE FINANCIAL PACKAGES   ');
  console.log('======================================================================\n');

  // Query all funds with portfolio holdings
  const allFundsWithHoldings = await prisma.mutualFund.findMany({
    where: {
      holdings: { some: {} }
    },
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
      portfolioStatus: true,
      amc: { select: { code: true, name: true } },
      holdings: {
        select: {
          percentageOfNav: true
        }
      }
    }
  });

  console.log(`Total funds with at least 1 holding in fund_holdings: ${allFundsWithHoldings.length}`);

  let completeAll6 = 0;
  let completeNonZeroNav = 0;
  let missingAum = 0;
  let missingNav = 0;
  let zeroNav = 0;
  let missingNavDate = 0;
  let missingTer = 0;
  let missingBenchmark = 0;
  let invalidWeight = 0;

  const amcBreakdownComplete = {};

  for (const f of allFundsWithHoldings) {
    const hasAum = f.aumCrores !== null && Number(f.aumCrores) > 0;
    const hasNav = f.latestNav !== null;
    const isNavPositive = hasNav && Number(f.latestNav) > 0;
    const hasNavDate = f.navDate !== null;
    const hasTer = f.expenseRatio !== null && Number(f.expenseRatio) >= 0;
    const hasBenchmark = f.benchmark !== null && f.benchmark.trim() !== '';

    const totalWeight = f.holdings.reduce((sum, h) => sum + Number(h.percentageOfNav), 0);
    const hasValidWeight = totalWeight >= 98.99 && totalWeight <= 101.51;

    if (!hasAum) missingAum++;
    if (!hasNav) missingNav++;
    if (hasNav && !isNavPositive) zeroNav++;
    if (!hasNavDate) missingNavDate++;
    if (!hasTer) missingTer++;
    if (!hasBenchmark) missingBenchmark++;
    if (!hasValidWeight) invalidWeight++;

    if (hasAum && hasNav && hasNavDate && hasTer && hasBenchmark && hasValidWeight) {
      completeAll6++;
      if (isNavPositive) completeNonZeroNav++;

      const amcCode = f.amc.code;
      amcBreakdownComplete[amcCode] = (amcBreakdownComplete[amcCode] || 0) + 1;
    }
  }

  console.log('\nAUDIT RESULTS (Direct Database Field Recalculation):');
  console.log(`  1. Total Funds with Holdings:                       ${allFundsWithHoldings.length}`);
  console.log(`  2. Funds with Missing / Null AUM:                   ${missingAum}`);
  console.log(`  3. Funds with Missing / Null NAV:                   ${missingNav}`);
  console.log(`  4. Funds with Zero NAV:                             ${zeroNav}`);
  console.log(`  5. Funds with Missing / Null NAV Date:              ${missingNavDate}`);
  console.log(`  6. Funds with Missing / Null TER:                   ${missingTer}`);
  console.log(`  7. Funds with Missing / Null Benchmark:             ${missingBenchmark}`);
  console.log(`  8. Funds with Invalid Holdings Weight:              ${invalidWeight}`);
  console.log(`\n----------------------------------------------------------------------`);
  console.log(`  TOTAL SCHEMES WITH ALL 6 FINANCIAL FIELDS:          ${completeAll6}`);
  console.log(`  TOTAL SCHEMES WITH ALL 6 FIELDS AND NAV > 0:        ${completeNonZeroNav}`);
  console.log(`----------------------------------------------------------------------\n`);

  console.log('Complete Financial Packages Breakdown by AMC:');
  for (const [code, count] of Object.entries(amcBreakdownComplete).sort((a,b) => b[1] - a[1])) {
    console.log(`  - ${code.padEnd(25)}: ${count.toString().padStart(4)} complete schemes`);
  }

  // Cross-reference with Stale vs Genuine
  console.log('\nCross-Referencing Complete Packages with Disclosure Currency (2026 vs 2024):');
  const staleAmcs = new Set(['sbi-mf', 'tata-mf']);
  let genuineComplete = 0;
  let staleComplete = 0;
  for (const [code, count] of Object.entries(amcBreakdownComplete)) {
    if (staleAmcs.has(code)) {
      staleComplete += count;
    } else {
      genuineComplete += count;
    }
  }
  console.log(`  - Genuine September 2026 Complete Packages: ${genuineComplete}`);
  console.log(`  - Stale September 2024 Complete Packages:   ${staleComplete} (SBI & Tata)`);

  await prisma.$disconnect();
}

auditCompletePackages().catch(console.error);
