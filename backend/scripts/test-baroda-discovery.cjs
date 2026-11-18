const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function testBaroda() {
  const { BarodaAdapter } = await import('../src/scraper/adapters/BarodaAdapter.js');
  const adapter = new BarodaAdapter();
  const discovered = await adapter.discoverSchemes(prisma);
  console.log(`BarodaAdapter discovered ${discovered.length} schemes.`);
  if (discovered.length > 0) {
    console.log('Sample 1:', {
      schemeCode: discovered[0].scheme.schemeCode,
      schemeName: discovered[0].scheme.schemeName,
      sheetName: discovered[0].sheetName,
    });
    console.log('Sample 2:', {
      schemeCode: discovered[1].scheme.schemeCode,
      schemeName: discovered[1].scheme.schemeName,
      sheetName: discovered[1].sheetName,
    });
  }
  await prisma.$disconnect();
}

testBaroda().catch(console.error);
