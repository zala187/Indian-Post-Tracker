const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient({
  datasources: { db: { url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker_v2?schema=public' } }
});

async function main() {
  const totalSchemes = await prisma.mutualFund.count();
  const verifiedSchemes = await prisma.mutualFund.count({ where: { portfolioStatus: 'PORTFOLIO_VERIFIED' } });
  const totalHoldings = await prisma.fundHolding.count();

  // AUM Column Sum
  const aumRes = await prisma.$queryRawUnsafe(`
    SELECT SUM(aum_crores)::numeric as total_aum 
    FROM mutual_funds 
    WHERE portfolio_status = 'PORTFOLIO_VERIFIED';
  `);
  const colSumAum = Number(aumRes[0].total_aum);

  // Securities count
  const totalSecurities = await prisma.security.count();

  console.log('Database Baseline State:');
  console.log(`- Total Schemes:    ${totalSchemes} (Target: 14,430) -> ${totalSchemes === 14430 ? 'PASS' : 'FAIL'}`);
  console.log(`- Verified Schemes: ${verifiedSchemes} (Target: 30) -> ${verifiedSchemes === 30 ? 'PASS' : 'FAIL'}`);
  console.log(`- Total Holdings:   ${totalHoldings} (Target: 2,109) -> ${totalHoldings === 2109 ? 'PASS' : 'FAIL'}`);
  console.log(`- Total Securities: ${totalSecurities} (Target: 286) -> ${totalSecurities === 286 ? 'PASS' : 'FAIL'}`);
  console.log(`- Verified AUM Sum: ₹${colSumAum.toLocaleString('en-IN', { minimumFractionDigits: 4 })} Cr`);

  await prisma.$disconnect();

  if (totalSchemes !== 14430 || verifiedSchemes !== 30 || totalHoldings !== 2109) {
    process.exit(1);
  }
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
