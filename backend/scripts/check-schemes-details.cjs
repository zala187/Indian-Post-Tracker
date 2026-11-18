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
    '153064', // Auto Index
    '153060', // Realty Index
    '152389', // Nifty Bank Index
    '152392', // Nifty IT Index
    '118585', // Arbitrage
    '118701', // Liquid
    '118785', '118791', // Sensex
    '118715', '118719', // Money Market
    '118770', '118769'  // Quant
  ];

  const funds = await prisma.mutualFund.findMany({
    where: { schemeCode: { in: codes } },
    include: { amc: true }
  });

  console.table(funds.map(f => ({
    id: f.id,
    code: f.schemeCode,
    name: f.schemeName.slice(0, 45),
    plan: f.planType,
    option: f.optionType,
    category: f.category.slice(0, 25),
    nav: f.latestNav,
    navDate: f.navDate
  })));

  await prisma.$disconnect();
}

main().catch(console.error);
