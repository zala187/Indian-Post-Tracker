const { PrismaClient } = require('../node_modules/@prisma/client');
const prisma = new PrismaClient({
  datasources: {
    db: {
      url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker_v2?schema=public'
    }
  }
});

async function main() {
  const amcs = await prisma.amc.findMany({ orderBy: { id: 'asc' } });
  console.log(`Total AMCs: ${amcs.length}`);
  for (const a of amcs) {
    const fundCount = await prisma.mutualFund.count({ where: { amcId: a.id } });
    const verifiedCount = await prisma.mutualFund.count({ where: { amcId: a.id, portfolioStatus: 'PORTFOLIO_VERIFIED' } });
    console.log(`[ID ${a.id}] Code: ${a.code} | Name: ${a.name} | Funds: ${fundCount} (Verified: ${verifiedCount})`);
  }
}

main().catch(console.error).finally(() => prisma.$disconnect());
