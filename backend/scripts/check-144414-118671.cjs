const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const funds = await prisma.mutualFund.findMany({
    where: { schemeCode: { in: ['144414', '118671'] } },
    include: { amc: true }
  });
  console.log(JSON.stringify(funds, null, 2));
}

main().catch(console.error).finally(() => prisma.$disconnect());
