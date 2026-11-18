const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const totalSecurities = await prisma.security.count();
  const byAssetType = await prisma.security.groupBy({
    by: ['assetType'],
    _count: { id: true }
  });

  const targetCodes = [
    '122639', '118668', '118989', '119598', '119018',
    '147481', '143269', '148958', '119727', '119721',
    '118778', '118650', '118759', '119133', '141808'
  ];

  const verifiedFunds = await prisma.mutualFund.findMany({
    where: { schemeCode: { in: targetCodes } },
    select: { id: true, schemeCode: true, schemeName: true }
  });

  const verifiedFundIds = verifiedFunds.map(f => f.id);

  const holdings = await prisma.fundHolding.findMany({
    where: { mutualFundId: { in: verifiedFundIds } },
    include: { security: true, mutualFund: true }
  });

  console.log(`=== TASK 3 DATABASE SECURITY AUDIT ===`);
  console.log(`Total Securities in Database: ${totalSecurities}`);
  console.log(`Securities by Asset Type:`);
  for (const b of byAssetType) {
    console.log(`  - ${b.assetType}: ${b._count.id}`);
  }

  console.log(`\nTotal Holdings in 15 Verified Funds: ${holdings.length}`);

  const uniqueSecIds = new Set();
  const uniqueIsins = new Set();
  const assetTypeMap = new Map();
  let withTicker = 0;
  let withSector = 0;
  let withMarketCap = 0;

  for (const h of holdings) {
    const s = h.security;
    uniqueSecIds.add(s.id);
    uniqueIsins.add(s.isin);
    const count = assetTypeMap.get(s.assetType) || 0;
    assetTypeMap.set(s.assetType, count + 1);
  }

  console.log(`Unique Securities in 15 Funds: ${uniqueSecIds.size}`);
  console.log(`Unique ISINs in 15 Funds: ${uniqueIsins.size}`);
  console.log(`Holdings breakdown by Asset Type:`);
  for (const [type, count] of assetTypeMap.entries()) {
    console.log(`  - ${type}: ${count}`);
  }

  const distinctSecurities = await prisma.security.findMany({
    where: { id: { in: Array.from(uniqueSecIds) } }
  });

  let eqCount = 0;
  let eqTickerCount = 0;
  let eqSectorCount = 0;
  let eqMarketCapCount = 0;

  for (const s of distinctSecurities) {
    if (s.ticker) withTicker++;
    if (s.sector) withSector++;
    if (s.marketCapCategory) withMarketCap++;

    if (s.assetType === 'EQUITY') {
      eqCount++;
      if (s.ticker) eqTickerCount++;
      if (s.sector) eqSectorCount++;
      if (s.marketCapCategory) eqMarketCapCount++;
    }
  }

  console.log(`\nDistinct Securities (total ${distinctSecurities.length}):`);
  console.log(`  - With Ticker: ${withTicker} (Equity: ${eqTickerCount}/${eqCount})`);
  console.log(`  - With Sector: ${withSector} (Equity: ${eqSectorCount}/${eqCount})`);
  console.log(`  - With MarketCapCategory: ${withMarketCap} (Equity: ${eqMarketCapCount}/${eqCount})`);

  // Sample equity securities without ticker or sector
  const missingTickerEquity = distinctSecurities.filter(s => s.assetType === 'EQUITY' && !s.ticker);
  console.log(`\nEquities missing Ticker: ${missingTickerEquity.length}`);
  if (missingTickerEquity.length > 0) {
    console.log(`Sample missing ticker:`, missingTickerEquity.slice(0, 5).map(s => `${s.isin}: ${s.name}`));
  }

  const missingSectorEquity = distinctSecurities.filter(s => s.assetType === 'EQUITY' && !s.sector);
  console.log(`Equities missing Sector: ${missingSectorEquity.length}`);
  if (missingSectorEquity.length > 0) {
    console.log(`Sample missing sector:`, missingSectorEquity.slice(0, 5).map(s => `${s.isin}: ${s.name}`));
  }
}

main().catch(console.error).finally(() => prisma.$disconnect());
