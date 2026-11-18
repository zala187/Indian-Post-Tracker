const { PrismaClient } = require('../node_modules/@prisma/client');
const prisma = new PrismaClient({
  datasources: { db: { url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker_v2?schema=public' } }
});

async function check() {
  const funds = await prisma.mutualFund.findMany({
    where: { schemeCode: { in: ['118989', '119018', '122639', '119598', '118668'] } }
  });
  for (const f of funds) {
    console.log(`Scheme ${f.schemeCode}: ${f.schemeName}`);
    console.log(`  ISIN: ${f.isin} | Category: ${f.category} | AUM: ${f.aumInCrores} Cr | Expense: ${f.expenseRatio}% | NAV: ${f.latestNav}`);
    console.log(`  Manager: ${f.fundManager} | Benchmark: ${f.benchmark}`);
  }
  await prisma.$disconnect();
}

check().catch(console.error);
