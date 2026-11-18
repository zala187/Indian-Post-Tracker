const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function testRegistry() {
  const { adapterRegistry } = await import('../src/scraper/adapters/AdapterRegistry.js');

  console.log('=== Testing AdapterRegistry ===');
  const allAdapters = adapterRegistry.getAllAdapters();
  console.log(`Total registered AMC adapters: ${allAdapters.length}`);

  const activeWithWorkbooks = adapterRegistry.getActiveAdaptersWithWorkbooks();
  console.log(`Active adapters with local workbooks: ${activeWithWorkbooks.length}`);
  for (const a of activeWithWorkbooks) {
    console.log(`  ✓ [${a.amcCode}] ${a.amcName} -> File: ${a.primaryFileName}`);
  }

  // Test getting adapter for scheme 122639 (PPFAS)
  const ppfasAdapter = await adapterRegistry.getAdapterForScheme('122639', prisma);
  console.log(`Adapter for scheme 122639:`, ppfasAdapter ? ppfasAdapter.amcCode : 'None');

  // Test getting adapter for scheme 118668 (Nippon)
  const nipponAdapter = await adapterRegistry.getAdapterForScheme('118668', prisma);
  console.log(`Adapter for scheme 118668:`, nipponAdapter ? nipponAdapter.amcCode : 'None');

  // Test resolving scheme 122639
  const ppfasRes = await ppfasAdapter.resolveScheme('122639', prisma);
  console.log(`PPFAS resolution status:`, ppfasRes.status, ppfasRes.config?.sheetName);

  await prisma.$disconnect();
}

testRegistry().catch(console.error);
