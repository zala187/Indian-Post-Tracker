const { PrismaClient } = require('@prisma/client');

const prismaProd = new PrismaClient({
  datasources: {
    db: {
      url: 'postgresql://postgres:7043@localhost:5432/mf_tracker?schema=public'
    }
  }
});

async function main() {
  console.log('=== CHECKING THE 6 WAVE 1 SCHEMES IN PRODUCTION (mf_tracker) ===\n');
  const codes = ['152156', '152157', '153905', '153821', '154320', '149355'];
  const funds = await prismaProd.mutualFund.findMany({
    where: { schemeCode: { in: codes } },
    include: {
      holdings: true,
      syncLogs: true
    }
  });

  for (const f of funds) {
    console.log(`Fund [${f.schemeCode}] ${f.schemeName}:`);
    console.log(`  Portfolio Status: ${f.portfolioStatus}`);
    console.log(`  Holdings in Production: ${f.holdings.length}`);
    console.log(`  Sync Logs in Production: ${f.syncLogs.length}`);
  }

  await prismaProd.$disconnect();
}

main().catch(console.error);
