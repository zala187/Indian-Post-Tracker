const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const targetCodes = [
  '122639', '118668', '118989', '119598', '119018',
  '147481', '143269', '148958', '119727', '119721',
  '118778', '118650', '118759', '119133', '141808'
];

async function main() {
  const funds = await prisma.mutualFund.findMany({
    where: { schemeCode: { in: targetCodes } },
    select: { id: true, schemeCode: true }
  });
  const fundIds = funds.map(f => f.id);

  const holdings = await prisma.fundHolding.findMany({
    where: { mutualFundId: { in: fundIds } },
    include: { security: true }
  });

  console.log(`Examined Holdings: ${holdings.length}`);

  const secMap = new Map();
  for (const h of holdings) {
    if (!secMap.has(h.security.id)) {
      secMap.set(h.security.id, {
        security: h.security,
        holdingsCount: 0,
        funds: new Set()
      });
    }
    const item = secMap.get(h.security.id);
    item.holdingsCount++;
    item.funds.add(h.mutualFundId);
  }

  console.log(`Unique Securities: ${secMap.size}`);

  let validIsinCount = 0;
  let syntheticIsinCount = 0;
  let otherIsinCount = 0;

  const standardIsinRegex = /^[A-Z]{2}[A-Z0-9]{9}[0-9]$/; // Standard 12-char ISIN
  const typeBreakdown = {};

  for (const [id, item] of secMap.entries()) {
    const s = item.security;
    typeBreakdown[s.assetType] = (typeBreakdown[s.assetType] || 0) + 1;

    if (standardIsinRegex.test(s.isin)) {
      validIsinCount++;
    } else if (s.isin.startsWith('SYN-') || s.isin.startsWith('CASH-')) {
      syntheticIsinCount++;
    } else {
      otherIsinCount++;
      console.log(`Non-standard ISIN: ${s.isin} (${s.assetType}) - ${s.name}`);
    }
  }

  console.log(`\nISIN Validation:`);
  console.log(`  - Standard 12-char ISINs: ${validIsinCount}`);
  console.log(`  - Synthetic ISINs (Cash/TREPS/Receivables): ${syntheticIsinCount}`);
  console.log(`  - Other/Non-standard ISINs: ${otherIsinCount}`);

  console.log(`\nUnique Securities by Asset Type:`, typeBreakdown);

  // Check top held stocks (cross-holding intelligence)
  const sortedByFunds = Array.from(secMap.values())
    .sort((a, b) => b.funds.size - a.funds.size);

  console.log(`\nTop 15 Most Widely Held Securities across the 15 Verified Funds:`);
  for (const item of sortedByFunds.slice(0, 15)) {
    const s = item.security;
    console.log(`  ${s.isin.padEnd(16)} | Held in ${String(item.funds.size).padStart(2)} funds | ${s.assetType.padEnd(15)} | ${s.name}`);
  }
}

main().catch(console.error).finally(() => prisma.$disconnect());
