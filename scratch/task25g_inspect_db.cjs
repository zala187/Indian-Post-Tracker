const { PrismaClient } = require('../backend/node_modules/@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const statuses = await prisma.mutualFund.groupBy({ by: ['portfolioStatus'], _count: { id: true } });
  console.log('Portfolio statuses:', statuses);
  
  // check schemes with holdings
  const schemesWithHoldings = await prisma.mutualFund.count({
    where: { holdings: { some: {} } }
  });
  console.log('Schemes with holdings:', schemesWithHoldings);

  await prisma.$disconnect();
}
main().catch(err => {
  console.error(err);
  process.exit(1);
});
