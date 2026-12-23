const { PrismaClient } = require('@prisma/client');
require('dotenv').config({ path: require('path').resolve(__dirname, '../.env') });

const prismaProd = new PrismaClient({
  datasources: { db: { url: process.env.DATABASE_URL } }
});

const prismaIso = new PrismaClient({
  datasources: { db: { url: process.env.ISOLATED_DATABASE_URL } }
});

async function main() {
  console.log('=== EXACT FORENSIC RECONCILIATION: PROD vs ISOLATED ===\n');

  // 1. SBI Schemes Comparison
  const sbiProd = await prismaProd.mutualFund.findMany({
    where: { amc: { code: 'sbi-mf' }, portfolioStatus: 'PORTFOLIO_VERIFIED' },
    select: { id: true, schemeCode: true, schemeName: true }
  });

  const sbiIso = await prismaIso.mutualFund.findMany({
    where: {
      amc: { code: 'sbi-mf' },
      portfolioStatus: { in: ['PORTFOLIO_VERIFIED', 'HISTORICAL_DISCLOSURE_ONLY'] }
    },
    select: { id: true, schemeCode: true, schemeName: true, portfolioStatus: true }
  });

  console.log(`SBI in Prod: ${sbiProd.length}`);
  console.log(`SBI in Isolated: ${sbiIso.length}`);

  const sbiProdCodes = new Set(sbiProd.map(s => s.schemeCode));
  const sbiIsoCodes = new Set(sbiIso.map(s => s.schemeCode));

  const sbiOnlyInIso = sbiIso.filter(s => !sbiProdCodes.has(s.schemeCode));
  const sbiOnlyInProd = sbiProd.filter(s => !sbiIsoCodes.has(s.schemeCode));

  console.log('\nSBI Schemes ONLY in Isolated:');
  console.log(JSON.stringify(sbiOnlyInIso, null, 2));

  console.log('\nSBI Schemes ONLY in Prod:');
  console.log(JSON.stringify(sbiOnlyInProd, null, 2));

  // 2. All 11 schemes difference between Isolated (1,809) and Prod (1,798)
  const allProdVerified = await prismaProd.mutualFund.findMany({
    where: { portfolioStatus: 'PORTFOLIO_VERIFIED' },
    select: { id: true, schemeCode: true, schemeName: true, amc: { select: { code: true } } }
  });

  const allIsoVerified = await prismaIso.mutualFund.findMany({
    where: { portfolioStatus: { in: ['PORTFOLIO_VERIFIED', 'HISTORICAL_DISCLOSURE_ONLY'] } },
    select: { id: true, schemeCode: true, schemeName: true, portfolioStatus: true, amc: { select: { code: true } } }
  });

  console.log(`\nTotal verified in Prod: ${allProdVerified.length}`);
  console.log(`Total verified in Isolated: ${allIsoVerified.length}`);
  console.log(`Difference: ${allIsoVerified.length - allProdVerified.length}`);

  const prodCodes = new Set(allProdVerified.map(f => f.schemeCode));
  const isoOnly = allIsoVerified.filter(f => !prodCodes.has(f.schemeCode));

  console.log(`\nExact ${isoOnly.length} schemes present in Isolated but NOT in Prod:`);
  for (let i = 0; i < isoOnly.length; i++) {
    const f = isoOnly[i];
    // Check holdings count in isolated
    const hCount = await prismaIso.fundHolding.count({ where: { mutualFundId: f.id } });
    console.log(`${i + 1}. [${f.schemeCode}] ${f.schemeName} (${f.amc.code}) - Status: ${f.portfolioStatus}, Holdings: ${hCount}`);
  }

  // Also check if any are in Prod but NOT in Isolated
  const isoCodes = new Set(allIsoVerified.map(f => f.schemeCode));
  const prodOnly = allProdVerified.filter(f => !isoCodes.has(f.schemeCode));
  console.log(`\nSchemes in Prod but NOT in Isolated: ${prodOnly.length}`);
  if (prodOnly.length > 0) {
    console.log(prodOnly);
  }
}

main()
  .catch(console.error)
  .finally(async () => {
    await prismaProd.$disconnect();
    await prismaIso.$disconnect();
  });
