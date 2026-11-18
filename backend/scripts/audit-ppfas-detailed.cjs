const { PrismaClient } = require('@prisma/client');
const xlsx = require('xlsx');
const path = require('path');

const prisma = new PrismaClient({
  datasources: {
    db: {
      url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker_v2?schema=public'
    }
  }
});

async function main() {
  console.log('=== DETAILED AUDIT OF PPFAS FUND 122639 ===\n');

  const fund = await prisma.mutualFund.findUnique({
    where: { schemeCode: '122639' },
    include: {
      holdings: {
        include: { security: true },
        orderBy: { id: 'asc' }
      }
    }
  });

  console.log(`Fund: [${fund.schemeCode}] ${fund.schemeName}`);
  console.log(`Total Holdings: ${fund.holdings.length}`);
  console.log(`Holdings ID range: Min ID = ${fund.holdings[0]?.id}, Max ID = ${fund.holdings[fund.holdings.length - 1]?.id}`);

  let sumWeight = 0;
  let sumValueInr = 0;
  fund.holdings.forEach(h => {
    sumWeight += Number(h.percentageOfNav);
    sumValueInr += Number(h.marketValueInInr);
  });

  console.log(`Sum of percentageOfNav: ${sumWeight.toFixed(4)}%`);
  console.log(`Sum of marketValueInInr: ₹${(sumValueInr / 1e7).toFixed(4)} Cr`);
  console.log(`Disclosed AUM in DB: ₹${Number(fund.aumCrores).toFixed(4)} Cr`);
  console.log(`Variance between Market Value and AUM: ₹${Math.abs((sumValueInr / 1e7) - Number(fund.aumCrores)).toFixed(6)} Cr`);

  // Check the earliest holding IDs in the database across all funds
  const firstHoldings = await prisma.fundHolding.findMany({
    take: 20,
    orderBy: { id: 'asc' },
    include: { security: true }
  });
  console.log('\nFirst 20 holdings ever created in database:');
  firstHoldings.forEach(h => {
    console.log(`  ID: ${h.id} | FundID: ${h.mutualFundId} | Sec: ${h.security?.name} (${h.security?.isin}) | Month: ${h.portfolioMonth?.toISOString().slice(0, 10)} | Weight: ${h.percentageOfNav}%`);
  });

  // Check the 102 holdings of fund 122639: list them
  console.log('\n--- ALL 102 HOLDINGS OF PPFAS FLEXI CAP FUND (122639) ---');
  fund.holdings.forEach((h, idx) => {
    console.log(`${idx + 1}. [ID: ${h.id}] ISIN: ${h.security?.isin} | ${h.security?.name.slice(0, 32).padEnd(32)} | Qty: ${h.quantity} | Val: ₹${(Number(h.marketValueInInr) / 1e7).toFixed(2)} Cr | Weight: ${Number(h.percentageOfNav).toFixed(3)}% | Type: ${h.security?.assetType}`);
  });

  await prisma.$disconnect();
}

main().catch(console.error);
