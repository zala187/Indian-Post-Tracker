const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function check() {
  const devyani = await prisma.security.findUnique({ where: { isin: 'INE872J01023' } });
  console.log('Devyani security:', devyani);
  const bata = await prisma.security.findUnique({ where: { isin: 'INE176A01028' } });
  console.log('Bata security:', bata);

  const devHoldings = await prisma.fundHolding.findMany({
    where: { securityId: devyani.id },
    include: { mutualFund: true }
  });
  console.log(`Devyani held in ${devHoldings.length} funds:`);
  for (const h of devHoldings) {
    console.log(`  Fund: ${h.mutualFund.schemeCode} (${h.mutualFund.schemeName})`);
  }

  await prisma.$disconnect();
}
check().catch(console.error);
