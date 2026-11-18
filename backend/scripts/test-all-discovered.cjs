const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function testAllDiscovered() {
  const { adapterRegistry } = await import('../src/scraper/adapters/AdapterRegistry.js');
  const activeAdapters = adapterRegistry.getActiveAdaptersWithWorkbooks();

  console.log('=== Testing discoverSchemes(prisma, { allPlans: true }) across all Active Adapters ===\n');

  let totalDiscovered = 0;
  for (const adapter of activeAdapters) {
    const discovered = await adapter.discoverSchemes(prisma, { allPlans: true });
    console.log(`AMC ${adapter.amcCode.padEnd(25)}: ${discovered.length.toString().padStart(4)} candidates discovered`);
    totalDiscovered += discovered.length;
  }

  console.log(`\nTOTAL DISCOVERED CANDIDATES ACROSS ALL ADAPTERS: ${totalDiscovered}`);
  await prisma.$disconnect();
}

testAllDiscovered().catch(console.error);
