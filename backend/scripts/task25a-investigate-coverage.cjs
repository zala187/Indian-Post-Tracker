const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient({ datasources: { db: { url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker_v2?schema=public' } } });

async function audit() {
  try {
    const totalSchemes = await prisma.mutualFund.count();
    const verifiedSchemes = await prisma.mutualFund.count({ where: { portfolioStatus: 'PORTFOLIO_VERIFIED' } });
    
    // Coverage counts for key fields
    const withAum = await prisma.mutualFund.count({ where: { aumCrores: { not: null } } });
    const withTer = await prisma.mutualFund.count({ where: { expenseRatio: { not: null } } });
    const withManager = await prisma.mutualFund.count({ where: { fundManager: { not: null } } });
    const withBenchmark = await prisma.mutualFund.count({ where: { benchmark: { not: null } } });
    const withExitLoad = await prisma.mutualFund.count({ where: { exitLoad: { not: null } } });
    const withNav = await prisma.mutualFund.count({ where: { latestNav: { not: null } } });
    const withNavDate = await prisma.mutualFund.count({ where: { navDate: { not: null } } });

    console.log('=== TASK 25A: FINANCIAL FIELD COVERAGE AUDIT (mf_tracker_v2) ===');
    console.log(`Total Schemes in Database:   ${totalSchemes}`);
    console.log(`Portfolio Verified Schemes:  ${verifiedSchemes}`);
    console.log(`Portfolio Unavailable:       ${totalSchemes - verifiedSchemes}\n`);

    console.log('--- Field Coverage Counts Across ALL 14,430 Schemes ---');
    console.log(`AUM (aumCrores):       Available: ${withAum.toString().padStart(6)} | Missing: ${(totalSchemes - withAum).toString().padStart(6)} (${((withAum / totalSchemes) * 100).toFixed(2)}%)`);
    console.log(`TER (expenseRatio):    Available: ${withTer.toString().padStart(6)} | Missing: ${(totalSchemes - withTer).toString().padStart(6)} (${((withTer / totalSchemes) * 100).toFixed(2)}%)`);
    console.log(`Fund Manager:          Available: ${withManager.toString().padStart(6)} | Missing: ${(totalSchemes - withManager).toString().padStart(6)} (${((withManager / totalSchemes) * 100).toFixed(2)}%)`);
    console.log(`Benchmark:             Available: ${withBenchmark.toString().padStart(6)} | Missing: ${(totalSchemes - withBenchmark).toString().padStart(6)} (${((withBenchmark / totalSchemes) * 100).toFixed(2)}%)`);
    console.log(`Exit Load:             Available: ${withExitLoad.toString().padStart(6)} | Missing: ${(totalSchemes - withExitLoad).toString().padStart(6)} (${((withExitLoad / totalSchemes) * 100).toFixed(2)}%)`);
    console.log(`NAV (latestNav):       Available: ${withNav.toString().padStart(6)} | Missing: ${(totalSchemes - withNav).toString().padStart(6)} (${((withNav / totalSchemes) * 100).toFixed(2)}%)`);
    console.log(`NAV Date:              Available: ${withNavDate.toString().padStart(6)} | Missing: ${(totalSchemes - withNavDate).toString().padStart(6)} (${((withNavDate / totalSchemes) * 100).toFixed(2)}%)`);

    // Check first 1,500 schemes
    const first1500 = await prisma.mutualFund.findMany({
      take: 1500,
      orderBy: { id: 'asc' },
      select: {
        id: true,
        schemeCode: true,
        schemeName: true,
        aumCrores: true,
        expenseRatio: true,
        fundManager: true,
        benchmark: true,
        exitLoad: true,
        latestNav: true,
        navDate: true,
        portfolioStatus: true
      }
    });

    const f1500_aum = first1500.filter(s => s.aumCrores !== null).length;
    const f1500_ter = first1500.filter(s => s.expenseRatio !== null).length;
    const f1500_nav = first1500.filter(s => s.latestNav !== null).length;
    const f1500_mgr = first1500.filter(s => s.fundManager !== null).length;
    const f1500_bmk = first1500.filter(s => s.benchmark !== null).length;
    const f1500_ver = first1500.filter(s => s.portfolioStatus === 'PORTFOLIO_VERIFIED').length;

    console.log('\n--- Field Coverage in First 1,500 Schemes ---');
    console.log(`AUM:          ${f1500_aum} / 1500 (${((f1500_aum / 1500) * 100).toFixed(2)}%)`);
    console.log(`TER:          ${f1500_ter} / 1500 (${((f1500_ter / 1500) * 100).toFixed(2)}%)`);
    console.log(`NAV:          ${f1500_nav} / 1500 (${((f1500_nav / 1500) * 100).toFixed(2)}%)`);
    console.log(`Fund Manager: ${f1500_mgr} / 1500 (${((f1500_mgr / 1500) * 100).toFixed(2)}%)`);
    console.log(`Benchmark:    ${f1500_bmk} / 1500 (${((f1500_bmk / 1500) * 100).toFixed(2)}%)`);
    console.log(`Verified:     ${f1500_ver} / 1500`);

    // Check AMC breakdown
    const amcCoverage = await prisma.$queryRawUnsafe(`
      SELECT 
        a.code as amc_code,
        a.name as amc_name,
        count(m.id) as total_schemes,
        count(m.aum_crores) as with_aum,
        count(m.expense_ratio) as with_ter,
        count(m.latest_nav) as with_nav,
        count(CASE WHEN m.portfolio_status = 'PORTFOLIO_VERIFIED' THEN 1 END) as verified_count
      FROM amcs a
      JOIN mutual_funds m ON m.amc_id = a.id
      GROUP BY a.code, a.name
      ORDER BY total_schemes DESC
      LIMIT 15;
    `);

    console.log('\n--- Top 15 AMCs Coverage Breakdown ---');
    console.log('AMC Code                 | Total | AUM  | TER  | NAV  | Verified');
    console.log('-------------------------+-------+------+------+------+---------');
    for (const r of amcCoverage) {
      console.log(
        `${r.amc_code.padEnd(24)} | ${String(r.total_schemes).padStart(5)} | ${String(r.with_aum).padStart(4)} | ${String(r.with_ter).padStart(4)} | ${String(r.with_nav).padStart(4)} | ${String(r.verified_count).padStart(8)}`
      );
    }

  } finally {
    await prisma.$disconnect();
  }
}

audit().catch(err => console.error(err.message));
