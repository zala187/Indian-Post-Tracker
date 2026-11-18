const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient({
  datasources: { db: { url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker_v2?schema=public' } }
});

async function main() {
  const funds = await prisma.mutualFund.findMany({
    where: { portfolioStatus: 'PORTFOLIO_VERIFIED' },
    select: { id: true, schemeCode: true, schemeName: true, aumCrores: true, amc: { select: { code: true } } },
    orderBy: { id: 'asc' }
  });
  console.log('Total verified funds:', funds.length);
  let sum = 0;
  for (const f of funds) {
    const val = Number(f.aumCrores) || 0;
    sum += val;
    console.log(`[${f.schemeCode}] AUM: ${f.aumCrores} (${val.toFixed(4)}) | ${f.amc.code} | ${f.schemeName.slice(0, 45)}`);
  }
  console.log('Total sum of aumCrores:', sum.toFixed(4));

  // Also query direct SQL SUM
  const sqlSum = await prisma.$queryRaw`SELECT SUM(aum_crores) as total_aum, COUNT(*) as count FROM mutual_funds WHERE portfolio_status = 'PORTFOLIO_VERIFIED'`;
  console.log('SQL Raw SUM of verified funds:', sqlSum);

  const sqlAllSum = await prisma.$queryRaw`SELECT SUM(aum_crores) as total_aum, COUNT(*) as count FROM mutual_funds`;
  console.log('SQL Raw SUM of ALL funds in DB:', sqlAllSum);
}

main()
  .catch(console.error)
  .finally(async () => {
    await prisma.$disconnect();
  });
