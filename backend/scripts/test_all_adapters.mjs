import { PrismaClient } from '@prisma/client';
import { AdapterRegistry } from '../src/scraper/adapters/AdapterRegistry.js';

const TEST_DB_URL = 'postgresql://postgres:7043@localhost:5432/mf_tracker_task4_isolated?schema=public';
const prisma = new PrismaClient({ datasources: { db: { url: TEST_DB_URL } } });

async function testAllAdapters() {
  const registry = new AdapterRegistry();
  registry._initAdapters();

  console.log(`Testing all registered adapters...`);
  for (const [code, adapter] of registry._adaptersByAmc.entries()) {
    try {
      if (typeof adapter.hasLocalWorkbook === 'function' && adapter.hasLocalWorkbook()) {
        const resolved = await adapter.discoverSchemes(prisma, { allPlans: true });
        const unav = resolved.filter(r => r.scheme.portfolioStatus === 'PORTFOLIO_UNAVAILABLE');
        console.log(`\nAdapter [${code}] (${adapter.amcName}):`);
        console.log(`  File: ${adapter.primaryFileName || 'N/A'}`);
        console.log(`  Resolved: ${resolved.length}, Unavailable in DB: ${unav.length}`);
        if (unav.length > 0) {
          unav.forEach(u => console.log(`    * [${u.scheme.id}] ${u.scheme.schemeCode} | ${u.scheme.schemeName} (${u.scheme.planType} ${u.scheme.optionType}) | Sheet: ${u.sheetName || 'default'}`));
        }
      }
    } catch (e) {
      console.log(`Error on adapter [${code}]:`, e.message);
    }
  }

  await prisma.$disconnect();
}

testAllAdapters().catch(console.error);
