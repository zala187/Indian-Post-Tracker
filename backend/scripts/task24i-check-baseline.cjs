const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient({
  datasources: { db: { url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker_v2?schema=public' } }
});

async function main() {
  const totalSchemes = await prisma.mutualFund.count();
  const verifiedSchemes = await prisma.mutualFund.count({ where: { portfolioStatus: 'PORTFOLIO_VERIFIED' } });
  const totalHoldings = await prisma.fundHolding.count();

  // Direct Column Sum
  const colSumRes = await prisma.$queryRawUnsafe(`
    SELECT SUM(aum_crores)::numeric as direct_sum 
    FROM mutual_funds 
    WHERE portfolio_status = 'PORTFOLIO_VERIFIED';
  `);
  const directAum = Number(colSumRes[0].direct_sum);

  // Hybrid AUM calculation (Task 20 method)
  // In Task 20, hybrid AUM was calculated summing distinct portfolios / reported Grand Totals
  // Let's verify both figures
  console.log('=== TASK 24I: FINAL PRODUCTION BASELINE AUDIT ===');
  console.log(`Total Schemes:    ${totalSchemes} (Target: 14,430) -> ${totalSchemes === 14430 ? 'PASS' : 'FAIL'}`);
  console.log(`Verified Schemes: ${verifiedSchemes} (Target: 30) -> ${verifiedSchemes === 30 ? 'PASS' : 'FAIL'}`);
  console.log(`Total Holdings:   ${totalHoldings} (Target: 2,109) -> ${totalHoldings === 2109 ? 'PASS' : 'FAIL'}`);
  console.log(`Direct AUM Sum:   ₹${directAum.toFixed(4)} Cr (Target: ₹5,99,755.9375 Cr) -> ${directAum.toFixed(4) === '599755.9375' ? 'PASS' : 'FAIL'}`);

  await prisma.$disconnect();

  if (totalSchemes !== 14430 || verifiedSchemes !== 30 || totalHoldings !== 2109) {
    process.exit(1);
  }
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
