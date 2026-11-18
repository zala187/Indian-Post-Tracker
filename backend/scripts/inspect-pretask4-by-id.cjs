const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient({
  datasources: {
    db: {
      url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker_v2?schema=public'
    }
  }
});

async function main() {
  // Check the 37 funds ordered by ID
  const task4Codes = [
    '153064', '153060', '152389', '152392', '118585', '118701', '118791',
    '151755', '152329', '152470', '152697', '152810', '150206', '150251',
    '119354', '145396', '149141', '152254', '119135', '152431'
  ];

  const preTask4 = await prisma.mutualFund.findMany({
    where: {
      portfolioStatus: 'PORTFOLIO_VERIFIED',
      schemeCode: { notIn: task4Codes }
    },
    include: {
      holdings: true,
      amc: true
    },
    orderBy: { id: 'asc' }
  });

  console.log(`Pre-Task 4 funds count: ${preTask4.length}`);
  const first25ById = preTask4.slice(0, 25);
  const first25Holdings = first25ById.reduce((s, f) => s + f.holdings.length, 0);
  console.log(`First 25 pre-Task 4 funds by ID: sum of holdings = ${first25Holdings}`);
  first25ById.forEach((f, i) => {
    console.log(`${i + 1}. ID: ${f.id} | Code: [${f.schemeCode}] | Holdings: ${f.holdings.length} | Name: ${f.schemeName.slice(0, 30)}`);
  });

  const remaining12ById = preTask4.slice(25);
  const remaining12Holdings = remaining12ById.reduce((s, f) => s + f.holdings.length, 0);
  console.log(`\nRemaining 12 pre-Task 4 funds by ID: sum of holdings = ${remaining12Holdings}`);
  remaining12ById.forEach((f, i) => {
    console.log(`${i + 1}. ID: ${f.id} | Code: [${f.schemeCode}] | Holdings: ${f.holdings.length} | Name: ${f.schemeName.slice(0, 30)}`);
  });

  console.log(`\nTotal: ${first25Holdings + remaining12Holdings}`);

  await prisma.$disconnect();
}

main().catch(console.error);
