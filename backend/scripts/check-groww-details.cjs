const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient({
  datasources: {
    db: {
      url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker_v2?schema=public'
    }
  }
});

async function main() {
  const codes = [
    '152254', '152273',
    '152431', '152436',
    '152636', '152637',
    '119135', '119136', '119137', '119138', '119139'
  ];
  const funds = await prisma.mutualFund.findMany({
    where: { schemeCode: { in: codes } }
  });
  console.table(funds.map(f => ({
    id: f.id,
    code: f.schemeCode,
    name: f.schemeName.slice(0, 45),
    plan: f.planType,
    option: f.optionType,
    nav: f.latestNav
  })));
  await prisma.$disconnect();
}

main().catch(console.error);
