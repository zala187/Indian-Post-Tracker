const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient({ datasources: { db: { url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker_v2?schema=public' } } });

async function checkNippon() {
  const funds = await prisma.mutualFund.findMany({
    where: {
      portfolioStatus: 'PORTFOLIO_VERIFIED',
      amc: { code: { in: ['nippon-mf', 'nippon-india-mf'] } }
    },
    select: { id: true, schemeCode: true, schemeName: true, aumCrores: true, benchmark: true },
    orderBy: { id: 'asc' }
  });
  console.log(`Found ${funds.length} verified Nippon funds:`);
  funds.forEach(f => {
    console.log(`[ID ${f.id}] Code: ${f.schemeCode} | ${f.schemeName} | AUM: ${f.aumCrores} | BM: ${f.benchmark}`);
  });
  await prisma.$disconnect();
}
checkNippon().catch(err => console.error(err));
