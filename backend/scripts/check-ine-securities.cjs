const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function checkIneSecurities() {
  const ineNonEquity = await prisma.security.findMany({
    where: {
      isin: { startsWith: 'INE' },
      assetType: { not: 'EQUITY' },
    }
  });

  console.log(`Found ${ineNonEquity.length} INE securities with assetType !== EQUITY:`);
  for (const s of ineNonEquity) {
    console.log(`  [${s.assetType}] ${s.isin} - ${s.name}`);
  }

  await prisma.$disconnect();
}

checkIneSecurities().catch(console.error);
