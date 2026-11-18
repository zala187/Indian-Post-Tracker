const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const funds = await prisma.mutualFund.findMany({
    where: { schemeCode: { in: ['150627', '118691', '105689', '118671', '144414'] } }
  });
  console.log('Funds found in DB:', JSON.stringify(funds, null, 2));
}

main().catch(console.error).finally(() => prisma.$disconnect());
