const path = require('path');
const { PrismaClient } = require(path.join(__dirname, '../backend/node_modules/@prisma/client'));
const prisma = new PrismaClient({
  datasources: { db: { url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker?schema=public' } }
});

async function main() {
  const codes = ['119421', '148475', '103349', '103491', '151753', '152137', '152327', '153739', '154705', '109472'];
  const funds = await prisma.mutualFund.findMany({
    where: { schemeCode: { in: codes } },
    select: {
      schemeCode: true,
      schemeName: true,
      category: true,
      planType: true,
      optionType: true,
      fundManager: true,
      exitLoad: true,
      benchmark: true,
      portfolioStatus: true,
      amc: { select: { code: true, name: true } }
    },
    orderBy: { id: 'asc' }
  });

  console.log(JSON.stringify(funds, null, 2));
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
