const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient({
  datasources: {
    db: {
      url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker_v2?schema=public'
    }
  }
});

const targetCodes = [
  '122639', '118668', '118989', '119598', '119018',
  '147481', '143269', '148958', '119727', '119721',
  '118778', '118650', '118759', '119133', '141808'
];

async function main() {
  const funds = await prisma.mutualFund.findMany({
    where: { schemeCode: { in: targetCodes } },
    select: { id: true, schemeCode: true, schemeName: true }
  });
  const fundIds = funds.map(f => f.id);

  const holdings = await prisma.fundHolding.findMany({
    where: { mutualFundId: { in: fundIds } },
    include: { security: true }
  });

  const secMap = new Map();
  for (const h of holdings) {
    if (h.security) {
      secMap.set(h.security.id, h.security);
    }
  }

  console.log('Total unique securities in 15 funds:', secMap.size);

  const byAssetType = {};
  const isinRegex = /^[A-Z]{2}[A-Z0-9]{9}[0-9]$/; // Standard 12-char ISIN
  
  const validIsinSecurities = [];
  const nonStandardSecurities = [];

  for (const [id, s] of secMap.entries()) {
    byAssetType[s.assetType] = (byAssetType[s.assetType] || 0) + 1;
    if (s.isin && isinRegex.test(s.isin) && !s.isin.startsWith('SYN-')) {
      validIsinSecurities.push(s);
    } else {
      nonStandardSecurities.push(s);
    }
  }

  console.log('\n--- 1. ALL 644 UNIQUE SECURITIES BY ASSET TYPE ---');
  console.table(byAssetType);

  console.log('\n--- 2. NON-STANDARD / SYNTHETIC SECURITIES (' + nonStandardSecurities.length + ') ---');
  console.table(nonStandardSecurities.map(s => ({
    id: s.id,
    isin: s.isin,
    name: s.name,
    assetType: s.assetType,
    sector: s.sector
  })));

  const validByAssetType = {};
  for (const s of validIsinSecurities) {
    validByAssetType[s.assetType] = (validByAssetType[s.assetType] || 0) + 1;
  }
  console.log('\n--- 3. VALID ISIN SECURITIES BY ASSET TYPE (' + validIsinSecurities.length + ') ---');
  console.table(validByAssetType);

  // Let's also check all securities where assetType is NOT EQUITY or DEBT
  const others = Array.from(secMap.values()).filter(s => s.assetType !== 'EQUITY' && s.assetType !== 'DEBT');
  console.log('\n--- 4. SECURITIES WITH OTHER ASSET TYPES (' + others.length + ') ---');
  console.table(others.map(s => ({
    id: s.id,
    isin: s.isin,
    name: s.name,
    assetType: s.assetType,
    sector: s.sector,
    isValidIsin: s.isin && isinRegex.test(s.isin) && !s.isin.startsWith('SYN-')
  })));

  // Write full listing of all 644 securities to a JSON file for complete auditing
  const fs = require('fs');
  const allSecList = Array.from(secMap.values()).map(s => ({
    id: s.id,
    isin: s.isin,
    name: s.name,
    assetType: s.assetType,
    sector: s.sector,
    ticker: s.ticker,
    isValidIsin: !!(s.isin && isinRegex.test(s.isin) && !s.isin.startsWith('SYN-'))
  })).sort((a, b) => a.id - b.id);

  fs.writeFileSync('backend/scripts/task3-all-644-securities.json', JSON.stringify(allSecList, null, 2));
  console.log('\nWrote all 644 securities to backend/scripts/task3-all-644-securities.json');

  await prisma.$disconnect();
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
