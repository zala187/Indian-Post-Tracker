const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function testNippon() {
  const { NipponAdapter } = await import('../src/scraper/adapters/NipponAdapter.js');
  const adapter = new NipponAdapter();
  const discovered = await adapter.discoverSchemes(prisma);
  console.log(`NipponAdapter discovered ${discovered.length} schemes.`);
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

testNippon().catch(console.error);
