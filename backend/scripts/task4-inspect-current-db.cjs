const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient({
  datasources: {
    db: {
      url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker_v2?schema=public'
    }
  }
});



async function main() {
  console.log('=== TASK 4 STEP 1: CURRENT DATABASE STATE IN mf_tracker_v2 ===\n');

  // 1. Total AMFI schemes
  const totalSchemes = await prisma.mutualFund.count();
  console.log('Total AMFI Schemes (mutual_funds):', totalSchemes);

  // 2. Unique AMCs
  const totalAmcs = await prisma.amc.count();
  const amcsWithFunds = await prisma.mutualFund.groupBy({
    by: ['amcId'],
    _count: { id: true }
  });
  console.log('Total AMCs in DB:', totalAmcs);
  console.log('Unique AMCs with at least 1 scheme:', amcsWithFunds.length);

  // 3. Portfolio-verified schemes (funds with holdings)
  const fundsWithHoldings = await prisma.fundHolding.groupBy({
    by: ['mutualFundId'],
    _count: { id: true }
  });
  console.log('Portfolio-verified schemes (funds with holdings):', fundsWithHoldings.length);
  console.log('Schemes without verified portfolios:', totalSchemes - fundsWithHoldings.length);

  // Get details of portfolio-verified schemes
  const verifiedFundIds = fundsWithHoldings.map(f => f.mutualFundId);
  const verifiedFunds = await prisma.mutualFund.findMany({
    where: { id: { in: verifiedFundIds } },
    include: { amc: true },
    orderBy: { id: 'asc' }
  });
  console.log(`\nVerified schemes list (${verifiedFunds.length}):`);
  console.table(verifiedFunds.map(f => ({
    id: f.id,
    schemeCode: f.schemeCode,
    schemeName: f.schemeName.substring(0, 35),
    amc: f.amc ? f.amc.code : 'NULL',
    category: f.category.substring(0, 25),
    aum: f.aumCrores !== null ? `${Number(f.aumCrores).toFixed(2)} Cr` : 'NULL',
    ter: f.expenseRatio !== null ? `${Number(f.expenseRatio).toFixed(2)}%` : 'NULL',
    portfolioStatus: f.portfolioStatus,
    amfiStatus: f.amfiStatus
  })));

  // 4. Total authentic holdings
  const totalHoldings = await prisma.fundHolding.count();
  console.log('\nTotal holdings records in fund_holdings:', totalHoldings);

  // 5. Unique securities
  const totalSecurities = await prisma.security.count();
  console.log('Total securities in securities table:', totalSecurities);

  const distinctSecInHoldings = await prisma.fundHolding.groupBy({
    by: ['securityId']
  });
  console.log('Distinct securities referenced in fund_holdings:', distinctSecInHoldings.length);

  // 6. Duplicate holding records check: (mutual_fund_id, security_id, portfolio_month)
  const duplicateCheck = await prisma.$queryRaw`
    SELECT "mutual_fund_id", "security_id", "portfolio_month", COUNT(*) as cnt
    FROM "fund_holdings"
    GROUP BY "mutual_fund_id", "security_id", "portfolio_month"
    HAVING COUNT(*) > 1
  `;
  console.log('Duplicate holding records (composite key collision):', duplicateCheck.length);

  // 7. Verified AUM coverage
  const verifiedFundsWithAum = verifiedFunds.filter(f => f.aumCrores !== null);
  console.log(`\nVerified schemes with AUM: ${verifiedFundsWithAum.length} / ${verifiedFunds.length}`);
  const totalVerifiedAum = verifiedFundsWithAum.reduce((sum, f) => sum + Number(f.aumCrores), 0);
  console.log('Total AUM across verified funds:', totalVerifiedAum.toFixed(2), 'Cr');

  // 8. Total AUM and TER availability counts across entire database
  const totalWithAum = await prisma.mutualFund.count({ where: { aumCrores: { not: null } } });
  const totalWithTer = await prisma.mutualFund.count({ where: { expenseRatio: { not: null } } });
  console.log('\nEntire database AUM and TER availability:');
  console.log(`- Schemes with AUM: ${totalWithAum} / ${totalSchemes} (${((totalWithAum/totalSchemes)*100).toFixed(2)}%)`);
  console.log(`- Schemes with TER: ${totalWithTer} / ${totalSchemes} (${((totalWithTer/totalSchemes)*100).toFixed(2)}%)`);

  // 9. Latest NAV availability
  const totalWithNav = await prisma.mutualFund.count({ where: { latestNav: { not: null } } });
  console.log(`- Schemes with latestNav: ${totalWithNav} / ${totalSchemes} (${((totalWithNav/totalSchemes)*100).toFixed(2)}%)`);

  // 10. Source registry status distribution
  console.log('\n--- SOURCE REGISTRY STATUS DISTRIBUTION ---');
  const regMod = await import('../src/scraper/sourceRegistry.js');
  const verifiedSources = regMod.VERIFIED_SOURCES || {};
  const amcRegistry = regMod.AMC_STATUTORY_REGISTRY || {};

  console.log('Total registered AMCs in AMC_STATUTORY_REGISTRY:', Object.keys(amcRegistry).length);
  const amcStatuses = {};
  for (const entry of Object.values(amcRegistry)) {
    amcStatuses[entry.status] = (amcStatuses[entry.status] || 0) + 1;
  }
  console.table(amcStatuses);

  const registryEntries = Object.entries(verifiedSources);
  console.log('\nTotal verified schemes registered in sourceRegistry.js:', registryEntries.length);

  // Check how many registered schemes match schemes in mutual_funds
  const regCodes = Object.keys(verifiedSources);
  const matchedFunds = await prisma.mutualFund.findMany({
    where: { schemeCode: { in: regCodes } },
    select: { id: true, schemeCode: true, schemeName: true, portfolioStatus: true }
  });
  console.log(`Registered schemes present in mutual_funds table: ${matchedFunds.length} / ${regCodes.length}`);

  await prisma.$disconnect();
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
