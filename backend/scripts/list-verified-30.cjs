const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient({
  datasources: {
    db: { url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker_v2?schema=public' }
  }
});

async function main() {
  const verified = await prisma.mutualFund.findMany({
    where: { portfolioStatus: 'PORTFOLIO_VERIFIED' },
    include: { amc: true },
    orderBy: { schemeCode: 'asc' }
  });

  console.log(`Total Currently Verified Schemes in DB: ${verified.length}`);
  const amcBreakdown = {};
  verified.forEach((v, i) => {
    amcBreakdown[v.amc.code] = (amcBreakdown[v.amc.code] || 0) + 1;
    console.log(`${(i + 1).toString().padStart(2)}. AMFI: ${v.schemeCode.padEnd(8)} | AMC: ${v.amc.code.padEnd(22)} | AUM: ₹${Number(v.aumCrores || 0).toFixed(2).padStart(12)} Cr | Name: ${v.schemeName}`);
  });
  console.log('\nVerified Schemes AMC Breakdown:', amcBreakdown);

  await prisma.$disconnect();
}

main().catch(async (e) => {
  console.error(e);
  await prisma.$disconnect();
  process.exit(1);
});
