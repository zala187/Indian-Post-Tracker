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
    select: { id: true, schemeCode: true, schemeName: true, amc: true }
  });
  const fundIds = funds.map(f => f.id);

  // Find all securities associated with holdings of these 15 funds
  const holdings = await prisma.fundHolding.findMany({
    where: { mutualFundId: { in: fundIds } },
    include: {
      security: true,
      mutualFund: { include: { amc: true } }
    }
  });

  const synSecurities = new Map();
  for (const h of holdings) {
    if (h.security.isin.startsWith('SYN-') || !/^[A-Z]{2}[A-Z0-9]{9}[0-9]$/.test(h.security.isin)) {
      if (!synSecurities.has(h.security.id)) {
        synSecurities.set(h.security.id, {
          security: h.security,
          holdings: []
        });
      }
      synSecurities.get(h.security.id).holdings.push(h);
    }
  }

  console.log(`=== ISSUE 1: SYNTHETIC CASH / TREPS / BALANCING RECORDS ===`);
  console.log(`Total non-standard/synthetic security records found across 15 funds: ${synSecurities.size}\n`);

  for (const [id, item] of synSecurities.entries()) {
    const s = item.security;
    console.log(`--------------------------------------------------------------------------------`);
    console.log(`Security ID: ${s.id} | ISIN: ${s.isin}`);
    console.log(`Name:        ${s.name}`);
    console.log(`Asset Type:  ${s.assetType} | Sector: ${s.sector} | Ticker: ${s.ticker}`);
    console.log(`Total Holdings across verified funds: ${item.holdings.length}`);
    for (const h of item.holdings) {
      const f = h.mutualFund;
      console.log(`  - Fund: [${f.schemeCode}] ${f.schemeName} (${f.amc.code})`);
      console.log(`    Market Value: ₹${(Number(h.marketValueInInr) / 10000000).toFixed(4)} Cr (Raw INR: ${h.marketValueInInr})`);
      console.log(`    Weight: ${h.percentageOfNav}% | Quantity: ${h.quantity} | Month: ${h.portfolioMonth.toISOString().slice(0, 10)}`);
    }
  }
}

main().catch(console.error).finally(() => prisma.$disconnect());
