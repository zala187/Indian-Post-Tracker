const path = require('path');
const { PrismaClient } = require(path.resolve(__dirname, '../backend/node_modules/@prisma/client'));

const prisma = new PrismaClient({
  datasources: {
    db: { url: 'postgresql://mf_app_user:mf_app_password_2026@localhost:5432/mf_tracker?schema=public' }
  }
});

const targetCodes = [
  '119421', '101986', '101847', '119424',
  '103349', '103348', '103347', '119125', '119124', '119123',
  '148475', '148474', '148472', '148471',
  '152137', '152135', '152138', '152136',
  '103491', '103490', '141068', '141069',
  '151753', '151752',
  '152327',
  '153739', '153738',
  '154705', '154706', '154711', '154710'
];

async function dump31SchemeIds() {
  try {
    const funds = await prisma.mutualFund.findMany({
      where: { schemeCode: { in: targetCodes } },
      select: { id: true, schemeCode: true, isin: true, schemeName: true },
      orderBy: { schemeCode: 'asc' }
    });
    console.log(JSON.stringify(funds, null, 2));
  } finally {
    await prisma.$disconnect();
  }
}
dump31SchemeIds();
