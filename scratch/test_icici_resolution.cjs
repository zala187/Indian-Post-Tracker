const { PrismaClient } = require('../backend/node_modules/@prisma/client');
const prisma = new PrismaClient();

async function testResolution() {
  const { resolveSchemeSource, resolveSchemeSourceAsync } = await import('../backend/src/scraper/sourceRegistry.js');
  
  const codes = ['120377', '120586', '120323', '120596'];
  for (const c of codes) {
    const resAsync = await resolveSchemeSourceAsync(c, prisma);
    const resSync = resolveSchemeSource(c);
    console.log(`\n=== Scheme ${c} ===`);
    console.log('Async resolution:', resAsync);
    console.log('Sync resolution:', resSync);
  }
  await prisma.$disconnect();
}

testResolution();
