const fs = require('fs');
const path = require('path');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient({
  datasources: {
    db: { url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker_v2?schema=public' }
  }
});

async function auditDatabase() {
  console.log('================================================================================');
  console.log('TASK 24: PHASE 1 — COMPREHENSIVE DATABASE AUDIT (14,430 SCHEMES)');
  console.log('================================================================================\n');

  const totalFunds = await prisma.mutualFund.count();
  console.log(`Total Schemes in Database: ${totalFunds.toLocaleString('en-IN')}`);

  // Query counts for each field
  const [
    withSchemeName,
    withSchemeCode,
    withIsin,
    withAmc,
    withCategory,
    withLatestNav,
    withNavDate,
    withAumCrores,
    withExpenseRatio,
    withFundManager,
    withExitLoad,
    withBenchmark,
    withTurnoverRatio,
    withRiskLevel,
    withHoldings,
    withVerifiedPortfolio,
  ] = await Promise.all([
    prisma.mutualFund.count({ where: { schemeName: { not: '' } } }),
    prisma.mutualFund.count({ where: { schemeCode: { not: '' } } }),
    prisma.mutualFund.count({ where: { isin: { not: null } } }),
    prisma.mutualFund.count({ where: { amcId: { gt: 0 } } }),
    prisma.mutualFund.count({ where: { category: { not: '' } } }),
    prisma.mutualFund.count({ where: { latestNav: { not: null } } }),
    prisma.mutualFund.count({ where: { navDate: { not: null } } }),
    prisma.mutualFund.count({ where: { aumCrores: { not: null } } }),
    prisma.mutualFund.count({ where: { expenseRatio: { not: null } } }),
    prisma.mutualFund.count({ where: { fundManager: { not: null } } }),
    prisma.mutualFund.count({ where: { exitLoad: { not: null } } }),
    prisma.mutualFund.count({ where: { benchmark: { not: null } } }),
    prisma.mutualFund.count({ where: { turnoverRatio: { not: null } } }),
    prisma.mutualFund.count({ where: { riskLevel: { not: null } } }),
    prisma.mutualFund.count({ where: { holdings: { some: {} } } }),
    prisma.mutualFund.count({ where: { portfolioStatus: 'PORTFOLIO_VERIFIED' } }),
  ]);

  const metrics = [
    { field: 'Scheme Name', available: withSchemeName, missing: totalFunds - withSchemeName },
    { field: 'AMFI Scheme Code', available: withSchemeCode, missing: totalFunds - withSchemeCode },
    { field: 'ISIN (Growth/Div)', available: withIsin, missing: totalFunds - withIsin },
    { field: 'AMC Association', available: withAmc, missing: totalFunds - withAmc },
    { field: 'Scheme Category', available: withCategory, missing: totalFunds - withCategory },
    { field: 'Latest NAV', available: withLatestNav, missing: totalFunds - withLatestNav },
    { field: 'NAV Valuation Date', available: withNavDate, missing: totalFunds - withNavDate },
    { field: 'Month-End AUM (₹ Cr)', available: withAumCrores, missing: totalFunds - withAumCrores },
    { field: 'Expense Ratio (TER %)', available: withExpenseRatio, missing: totalFunds - withExpenseRatio },
    { field: 'Fund Manager', available: withFundManager, missing: totalFunds - withFundManager },
    { field: 'Exit Load Policy', available: withExitLoad, missing: totalFunds - withExitLoad },
    { field: 'Benchmark Index', available: withBenchmark, missing: totalFunds - withBenchmark },
    { field: 'Portfolio Turnover', available: withTurnoverRatio, missing: totalFunds - withTurnoverRatio },
    { field: 'Riskometer Level', available: withRiskLevel, missing: totalFunds - withRiskLevel },
    { field: 'Portfolio Holdings Disclosed', available: withHoldings, missing: totalFunds - withHoldings },
    { field: 'Verified Portfolio Status', available: withVerifiedPortfolio, missing: totalFunds - withVerifiedPortfolio },
  ];

  console.log('\n--- FIELD AVAILABILITY SUMMARY TABLE ---');
  console.log('---------------------------------------------------------------------------------------------');
  console.log('FIELD NAME                       | AVAILABLE  | MISSING    | COVERAGE % | STATUS            ');
  console.log('---------------------------------------------------------------------------------------------');
  metrics.forEach((m) => {
    const pct = ((m.available / totalFunds) * 100).toFixed(2);
    const status = m.missing === 0 ? 'COMPLETE (100%)' : m.available > 10000 ? 'HIGH COVERAGE' : m.available > 0 ? 'PARTIAL PILOT' : 'UNPOPULATED';
    console.log(
      `${m.field.padEnd(32, ' ')} | ${String(m.available).padStart(10, ' ')} | ${String(m.missing).padStart(10, ' ')} | ${(pct + '%').padStart(10, ' ')} | ${status}`
    );
  });
  console.log('---------------------------------------------------------------------------------------------');

  // Distribution by AMC
  const amcStats = await prisma.amc.findMany({
    select: {
      id: true,
      code: true,
      name: true,
      _count: {
        select: {
          mutualFunds: true,
        },
      },
    },
    orderBy: { mutualFunds: { _count: 'desc' } },
  });

  console.log(`\n--- AMC DISTRIBUTION (TOP 15 OF ${amcStats.length} AMCS) ---`);
  amcStats.slice(0, 15).forEach((a, i) => {
    console.log(`  ${String(i + 1).padStart(2, ' ')}. ${a.name.slice(0, 45).padEnd(45, ' ')} : ${String(a._count.mutualFunds).padStart(5, ' ')} schemes`);
  });

  // Distribution by Category
  const categoryStats = await prisma.mutualFund.groupBy({
    by: ['category'],
    _count: { id: true },
    orderBy: { _count: { id: 'desc' } },
  });

  console.log(`\n--- CATEGORY DISTRIBUTION (TOP 15 OF ${categoryStats.length} CATEGORIES) ---`);
  categoryStats.slice(0, 15).forEach((c, i) => {
    console.log(`  ${String(i + 1).padStart(2, ' ')}. ${c.category.slice(0, 45).padEnd(45, ' ')} : ${String(c._count.id).padStart(5, ' ')} schemes`);
  });

  // Plan Type & Option Type breakdown
  const planStats = await prisma.mutualFund.groupBy({
    by: ['planType', 'optionType'],
    _count: { id: true },
  });
  console.log('\n--- PLAN TYPE & OPTION TYPE BREAKDOWN ---');
  planStats.forEach((p) => {
    console.log(`  - Plan: ${p.planType.padEnd(10, ' ')} | Option: ${p.optionType.padEnd(10, ' ')} : ${p._count.id} schemes`);
  });

  // Save audit data to JSON artifact
  const auditResult = {
    totalFunds,
    metrics,
    amcStats,
    categoryStats,
    planStats,
    timestamp: new Date().toISOString(),
  };

  const outPath = path.resolve(__dirname, '../data/backups/task24_phase1_audit_results.json');
  fs.writeFileSync(outPath, JSON.stringify(auditResult, null, 2));
  console.log(`\nAudit results saved to: ${outPath}`);

  await prisma.$disconnect();
}

auditDatabase().catch(async (e) => {
  console.error(e);
  await prisma.$disconnect();
  process.exit(1);
});
