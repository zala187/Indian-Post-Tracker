const { PrismaClient } = require('../backend/node_modules/@prisma/client');
const prisma = new PrismaClient();

async function baselineAudit() {
  console.log('======================================================================');
  console.log('            TASK 25: BASELINE FINANCIAL DATA COVERAGE AUDIT           ');
  console.log('======================================================================\n');

  const totalFunds = await prisma.mutualFund.count();
  const verifiedFunds = await prisma.mutualFund.count({ where: { portfolioStatus: 'PORTFOLIO_VERIFIED' } });

  console.log(`Total Mutual Funds in DB: ${totalFunds}`);
  console.log(`Portfolio-Verified Funds: ${verifiedFunds}`);

  // Field-wise overall
  const fields = ['aumCrores', 'expenseRatio', 'benchmark', 'fundManager', 'exitLoad'];
  console.log('\n--- OVERALL FIELD COVERAGE (ALL 14,430 FUNDS) ---');
  for (const f of fields) {
    const nonNullCount = await prisma.mutualFund.count({
      where: { [f]: { not: null } }
    });
    const pct = ((nonNullCount / totalFunds) * 100).toFixed(2);
    console.log(`  ${f.padEnd(15)}: ${String(nonNullCount).padStart(5)} / ${totalFunds} (${pct}%)`);
  }

  console.log('\n--- FIELD COVERAGE (1,797 PORTFOLIO-VERIFIED FUNDS) ---');
  for (const f of fields) {
    const nonNullCount = await prisma.mutualFund.count({
      where: { portfolioStatus: 'PORTFOLIO_VERIFIED', [f]: { not: null } }
    });
    const pct = ((nonNullCount / verifiedFunds) * 100).toFixed(2);
    console.log(`  ${f.padEnd(15)}: ${String(nonNullCount).padStart(5)} / ${verifiedFunds} (${pct}%)`);
  }

  // Direct vs Regular TER coverage
  const directFunds = await prisma.mutualFund.count({ where: { planType: { contains: 'Direct', mode: 'insensitive' } } });
  const regularFunds = await prisma.mutualFund.count({ where: { planType: { contains: 'Regular', mode: 'insensitive' } } });
  const otherFunds = totalFunds - directFunds - regularFunds;

  const directTerCount = await prisma.mutualFund.count({
    where: { planType: { contains: 'Direct', mode: 'insensitive' }, expenseRatio: { not: null } }
  });
  const regularTerCount = await prisma.mutualFund.count({
    where: { planType: { contains: 'Regular', mode: 'insensitive' }, expenseRatio: { not: null } }
  });

  console.log('\n--- TER (expense_ratio) BY PLAN TYPE ---');
  console.log(`  Direct Plans:  ${directTerCount} / ${directFunds} (${((directTerCount / directFunds) * 100).toFixed(2)}%)`);
  console.log(`  Regular Plans: ${regularTerCount} / ${regularFunds} (${((regularTerCount / regularFunds) * 100).toFixed(2)}%)`);
  console.log(`  Other Plans:   ${otherFunds}`);

  // AMC-wise coverage
  const amcStats = await prisma.$queryRaw`
    SELECT 
      a.id,
      a.code,
      a.name,
      COUNT(mf.id) as total_funds,
      COUNT(CASE WHEN mf.portfolio_status = 'PORTFOLIO_VERIFIED' THEN 1 END) as verified_funds,
      COUNT(mf.aum_crores) as aum_count,
      COUNT(mf.expense_ratio) as ter_count,
      COUNT(mf.benchmark) as benchmark_count,
      COUNT(mf.fund_manager) as manager_count,
      COUNT(mf.exit_load) as exit_load_count
    FROM amcs a
    JOIN mutual_funds mf ON mf.amc_id = a.id
    GROUP BY a.id, a.code, a.name
    ORDER BY total_funds DESC;
  `;

  console.log('\n--- AMC-WISE COVERAGE (TOP 20 AMCS BY FUND COUNT) ---');
  console.table(amcStats.slice(0, 20).map(r => ({
    code: r.code,
    total: Number(r.total_funds),
    verified: Number(r.verified_funds),
    aum: Number(r.aum_count),
    ter: Number(r.ter_count),
    bench: Number(r.benchmark_count),
    mgr: Number(r.manager_count),
    exit: Number(r.exit_load_count)
  })));

  // Coverage for the 15 verified AMCs
  console.log('\n--- COVERAGE FOR THE 15 VERIFIED AMCS ---');
  const verifiedAmcCodes = [
    'ppfas-mf', 'hdfc-mf', 'sbi-mf', 'nippon-mf', 'tata-mf',
    'groww-mf', 'baroda-bnp-paribas-mf', 'capitalmind-mf', 'monarch-mf', 'motilal-oswal-mf',
    'dsp-mf', 'quantum-mf', 'samco-mf', 'zerodha-case-mf', 'helios-mf'
  ];
  const verifiedAmcStats = amcStats.filter(r => verifiedAmcCodes.includes(r.code));
  console.table(verifiedAmcStats.map(r => ({
    code: r.code,
    total: Number(r.total_funds),
    verified: Number(r.verified_funds),
    aum: Number(r.aum_count),
    ter: Number(r.ter_count),
    bench: Number(r.benchmark_count),
    mgr: Number(r.manager_count),
    exit: Number(r.exit_load_count)
  })));
}

baselineAudit().catch(console.error).finally(() => prisma.$disconnect());
