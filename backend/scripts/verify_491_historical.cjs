const { PrismaClient } = require('@prisma/client');
require('dotenv').config({ path: require('path').resolve(__dirname, '../.env') });

const prismaIso = new PrismaClient({
  datasources: { db: { url: process.env.ISOLATED_DATABASE_URL } }
});

async function main() {
  console.log('=== VERIFICATION OF 491 HISTORICAL SCHEMES IN ISOLATED DB ===\n');

  const histFunds = await prismaIso.mutualFund.findMany({
    where: { portfolioStatus: 'HISTORICAL_DISCLOSURE_ONLY' },
    select: {
      id: true,
      schemeCode: true,
      schemeName: true,
      amc: { select: { code: true, name: true } },
      holdings: {
        select: { portfolioMonth: true },
        distinct: ['portfolioMonth']
      }
    },
    orderBy: [{ amcId: 'asc' }, { schemeCode: 'asc' }]
  });

  console.log(`Total Schemes with status 'HISTORICAL_DISCLOSURE_ONLY': ${histFunds.length}`);

  const byAmc = {};
  for (const f of histFunds) {
    const code = f.amc.code;
    byAmc[code] = (byAmc[code] || 0) + 1;
  }
  console.log('Breakdown by AMC:', byAmc);

  // Check holding dates for all 491 schemes
  const holdingDates = await prismaIso.$queryRaw`
    SELECT a.code as amc_code, fh.portfolio_month, count(distinct fh.mutual_fund_id)::int as funds_count, count(fh.id)::int as holdings_count
    FROM fund_holdings fh
    JOIN mutual_funds mf ON fh.mutual_fund_id = mf.id
    JOIN amcs a ON mf.amc_id = a.id
    WHERE mf.portfolio_status = 'HISTORICAL_DISCLOSURE_ONLY'
    GROUP BY a.code, fh.portfolio_month
    ORDER BY a.code, fh.portfolio_month;
  `;
  console.log('\nHolding rows for HISTORICAL_DISCLOSURE_ONLY schemes:');
  console.log(holdingDates);

  // Confirm they do NOT contribute to current-period coverage
  const currentCoverageCount = await prismaIso.mutualFund.count({
    where: {
      portfolioStatus: 'PORTFOLIO_VERIFIED'
    }
  });
  console.log(`\nCurrent Period Verified count (excluding historical): ${currentCoverageCount}`);

  // Confirm historical query
  const historicalQueryCount = await prismaIso.mutualFund.count({
    where: {
      portfolioStatus: 'HISTORICAL_DISCLOSURE_ONLY'
    }
  });
  console.log(`Historical Baseline Only count: ${historicalQueryCount}`);
  console.log(`Total active portfolios: ${currentCoverageCount + historicalQueryCount}`);
}

main().finally(() => prismaIso.$disconnect());
