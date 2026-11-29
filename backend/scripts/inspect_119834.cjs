const { PrismaClient } = require('@prisma/client');
require('dotenv').config({ path: require('path').resolve(__dirname, '../.env') });

const prismaIso = new PrismaClient({
  datasources: { db: { url: process.env.ISOLATED_DATABASE_URL } }
});

const prismaProd = new PrismaClient({
  datasources: { db: { url: process.env.DATABASE_URL } }
});

async function main() {
  console.log('=== INSPECTION OF SCHEME 119834 ===\n');

  const isoFund = await prismaIso.mutualFund.findUnique({
    where: { schemeCode: '119834' },
    include: {
      amc: true,
      holdings: {
        select: { id: true, portfolioMonth: true, percentageOfNav: true, securityId: true },
        take: 5
      }
    }
  });

  console.log('Isolated DB 119834 record:');
  console.log({
    id: isoFund?.id,
    schemeCode: isoFund?.schemeCode,
    schemeName: isoFund?.schemeName,
    portfolioStatus: isoFund?.portfolioStatus,
    amcCode: isoFund?.amc?.code,
    holdingsCount: await prismaIso.fundHolding.count({ where: { mutualFundId: isoFund?.id } }),
    holdingDates: await prismaIso.fundHolding.groupBy({
      by: ['portfolioMonth'],
      where: { mutualFundId: isoFund?.id },
      _count: { id: true }
    })
  });

  const prodFund = await prismaProd.mutualFund.findUnique({
    where: { schemeCode: '119834' },
    include: {
      amc: true,
      holdings: { take: 5 }
    }
  });

  console.log('\nProduction DB 119834 record:');
  console.log({
    id: prodFund?.id,
    schemeCode: prodFund?.schemeCode,
    schemeName: prodFund?.schemeName,
    portfolioStatus: prodFund?.portfolioStatus,
    amcCode: prodFund?.amc?.code,
    holdingsCount: await prismaProd.fundHolding.count({ where: { mutualFundId: prodFund?.id } })
  });

  // Now let's count verified in isolated DB by exact portfolioStatus
  console.log('\n=== EXACT COUNTS IN ISOLATED DB ===');
  const isoCounts = await prismaIso.mutualFund.groupBy({
    by: ['portfolioStatus'],
    _count: { id: true }
  });
  console.log('Isolated portfolio_status counts:', isoCounts);

  // Check how many have 2026 holdings vs 2024 holdings in Isolated DB
  const isoCurrentHoldingsFunds = await prismaIso.$queryRaw`
    SELECT count(distinct mutual_fund_id)::int as cnt
    FROM fund_holdings
    WHERE portfolio_month >= '2026-01-01'::date;
  `;
  console.log('Isolated distinct funds with 2026 holdings:', isoCurrentHoldingsFunds[0].cnt);

  const isoHistHoldingsFunds = await prismaIso.$queryRaw`
    SELECT count(distinct mutual_fund_id)::int as cnt
    FROM fund_holdings
    WHERE portfolio_month < '2026-01-01'::date;
  `;
  console.log('Isolated distinct funds with 2024 holdings:', isoHistHoldingsFunds[0].cnt);

  // Funds with BOTH 2024 and 2026 holdings
  const isoOverlapFunds = await prismaIso.$queryRaw`
    SELECT count(*)::int as cnt FROM (
      SELECT mutual_fund_id FROM fund_holdings WHERE portfolio_month >= '2026-01-01'::date
      INTERSECT
      SELECT mutual_fund_id FROM fund_holdings WHERE portfolio_month < '2026-01-01'::date
    ) t;
  `;
  console.log('Isolated distinct funds with BOTH 2024 and 2026 holdings:', isoOverlapFunds[0].cnt);

  const overlapDetail = await prismaIso.$queryRaw`
    SELECT mf.id, mf.scheme_code, mf.scheme_name, mf.portfolio_status, a.code as amc_code
    FROM mutual_funds mf
    JOIN amcs a ON mf.amc_id = a.id
    WHERE mf.id IN (
      SELECT mutual_fund_id FROM fund_holdings WHERE portfolio_month >= '2026-01-01'::date
      INTERSECT
      SELECT mutual_fund_id FROM fund_holdings WHERE portfolio_month < '2026-01-01'::date
    );
  `;
  console.log('OVERLAP FUND DETAIL:', overlapDetail);

  // Exact check in Production DB
  console.log('\n=== EXACT COUNTS IN PRODUCTION DB ===');
  const prodCounts = await prismaProd.mutualFund.groupBy({
    by: ['portfolioStatus'],
    _count: { id: true }
  });
  console.log('Production portfolio_status counts:', prodCounts);

  const prodCurrentHoldingsFunds = await prismaProd.$queryRaw`
    SELECT count(distinct mutual_fund_id)::int as cnt
    FROM fund_holdings
    WHERE portfolio_month >= '2026-01-01'::date;
  `;
  console.log('Production distinct funds with 2026 holdings:', prodCurrentHoldingsFunds[0].cnt);

  const prodHistHoldingsFunds = await prismaProd.$queryRaw`
    SELECT count(distinct mutual_fund_id)::int as cnt
    FROM fund_holdings
    WHERE portfolio_month < '2026-01-01'::date;
  `;
  console.log('Production distinct funds with 2024 holdings:', prodHistHoldingsFunds[0].cnt);
}

main().finally(async () => {
  await prismaIso.$disconnect();
  await prismaProd.$disconnect();
});
