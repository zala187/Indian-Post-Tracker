const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function audit1000Expansion() {
  console.log('======================================================================');
  console.log('     MASTER 1,000 SCHEMES EXPANSION - COMPREHENSIVE DB AUDIT          ');
  console.log('======================================================================\n');

  const totalSchemes = await prisma.mutualFund.count();
  const totalAmcs = await prisma.amc.count();
  const verifiedPortfolios = await prisma.mutualFund.count({ where: { portfolioStatus: 'PORTFOLIO_VERIFIED' } });
  const aumCount = await prisma.mutualFund.count({ where: { aumCrores: { not: null } } });
  const terCount = await prisma.mutualFund.count({ where: { expenseRatio: { not: null } } });
  const navCount = await prisma.mutualFund.count({ where: { latestNav: { not: null } } });
  const benchmarkCount = await prisma.mutualFund.count({ where: { benchmark: { not: null } } });
  
  // Schemes with complete statutory financial package (Portfolio, AUM, NAV, TER, Benchmark)
  const completeFinancialCount = await prisma.mutualFund.count({
    where: {
      portfolioStatus: 'PORTFOLIO_VERIFIED',
      aumCrores: { not: null },
      latestNav: { not: null },
      expenseRatio: { not: null },
      benchmark: { not: null },
    }
  });

  const totalHoldings = await prisma.fundHolding.count();
  const totalSecurities = await prisma.security.count();

  console.log('1. OVERALL METRICS:');
  console.log(`   - Total AMFI Schemes:                ${totalSchemes}`);
  console.log(`   - Total AMCs:                        ${totalAmcs}`);
  console.log(`   - Portfolio Verified Schemes:        ${verifiedPortfolios}`);
  console.log(`   - Schemes with AUM:                  ${aumCount}`);
  console.log(`   - Schemes with NAV:                  ${navCount}`);
  console.log(`   - Schemes with TER:                  ${terCount}`);
  console.log(`   - Schemes with Benchmark:            ${benchmarkCount}`);
  console.log(`   - COMPLETE FINANCIAL PACKAGES:       ${completeFinancialCount} (>= 1,000 required!)`);
  console.log(`   - Total Portfolio Holdings:          ${totalHoldings}`);
  console.log(`   - Total Master Securities:           ${totalSecurities}\n`);

  // AMC Breakdown
  console.log('2. AMC BREAKDOWN (Verified Schemes):');
  const amcStats = await prisma.mutualFund.groupBy({
    by: ['amcId'],
    where: { portfolioStatus: 'PORTFOLIO_VERIFIED' },
    _count: { id: true },
  });

  const allAmcs = await prisma.amc.findMany();
  const amcMap = new Map(allAmcs.map(a => [a.id, a]));

  const sortedAmcs = amcStats
    .map(s => ({
      name: amcMap.get(s.amcId)?.name || 'Unknown',
      code: amcMap.get(s.amcId)?.code || 'unknown',
      verifiedCount: s._count.id,
    }))
    .sort((a, b) => b.verifiedCount - a.verifiedCount);

  for (const a of sortedAmcs) {
    const totalInAmc = await prisma.mutualFund.count({ where: { amc: { code: a.code } } });
    console.log(`   - ${a.name.padEnd(50)} [${a.code}]: ${a.verifiedCount.toString().padStart(4)} verified / ${totalInAmc.toString().padStart(4)} total`);
  }

  // Check Devyani and Bata
  console.log('\n3. ASSET CLASSIFICATION SANITY CHECK:');
  const devyani = await prisma.security.findUnique({ where: { isin: 'INE872J01023' } });
  const bata = await prisma.security.findUnique({ where: { isin: 'INE176A01028' } });
  console.log(`   - Devyani (INE872J01023): ${devyani?.name} -> AssetType: ${devyani?.assetType}`);
  console.log(`   - Bata (INE176A01028):    ${bata?.name} -> AssetType: ${bata?.assetType}`);

  // Check for duplicate holdings
  console.log('\n4. INTEGRITY CHECK (Duplicates):');
  const duplicates = await prisma.$queryRaw`
    SELECT mutual_fund_id, security_id, portfolio_month, COUNT(*) as cnt
    FROM fund_holdings
    GROUP BY mutual_fund_id, security_id, portfolio_month
    HAVING COUNT(*) > 1
  `;
  console.log(`   - Duplicate (fund, security, month) rows: ${duplicates.length}`);

  // Check Weight consistency across verified funds
  console.log('\n5. WEIGHT CONSISTENCY CHECK:');
  const weightAnomalies = await prisma.$queryRaw`
    SELECT mf.scheme_code, mf.scheme_name, mf.category, SUM(fh.percentage_of_nav) as total_weight
    FROM fund_holdings fh
    JOIN mutual_funds mf ON fh.mutual_fund_id = mf.id
    GROUP BY mf.id, mf.scheme_code, mf.scheme_name, mf.category
    HAVING SUM(fh.percentage_of_nav) < 98.99 OR SUM(fh.percentage_of_nav) > 101.51
  `;
  console.log(`   - Verified funds with weight deviating from 99.0%-101.5%: ${weightAnomalies.length}`);
  if (weightAnomalies.length > 0) {
    for (const anom of weightAnomalies.slice(0, 10)) {
      console.log(`     * ${anom.scheme_code}: ${anom.scheme_name} -> Weight: ${parseFloat(anom.total_weight).toFixed(2)}% (${anom.category})`);
    }
  }

  // Check known mapping issues:
  console.log('\n6. KNOWN MAPPING ISSUES CHECK:');
  const fmp = await prisma.mutualFund.findUnique({ where: { schemeCode: '150627' }, include: { holdings: true } });
  console.log(`   - FMP XLIV Series 1 (150627): Status: ${fmp?.portfolioStatus}, AUM: ₹${fmp?.aumCrores} Cr, Holdings: ${fmp?.holdings.length}`);
  const qif = await prisma.mutualFund.findUnique({ where: { schemeCode: '118691' }, include: { holdings: true } });
  console.log(`   - Quarterly Interval Fund Series 2 (118691): Status: ${qif?.portfolioStatus}, AUM: ₹${qif?.aumCrores} Cr, Benchmark: ${qif?.benchmark}, Holdings: ${qif?.holdings.length}`);

  console.log('\n======================================================================');
  console.log('                          AUDIT COMPLETE                              ');
  console.log('======================================================================\n');

  await prisma.$disconnect();
}

audit1000Expansion().catch(console.error);
