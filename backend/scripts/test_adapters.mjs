import dotenv from 'dotenv';
import { PrismaClient } from '@prisma/client';
import { NipponAdapter } from '../src/scraper/adapters/NipponAdapter.js';
import { SbiAdapter } from '../src/scraper/adapters/SbiAdapter.js';
import { BarodaAdapter } from '../src/scraper/adapters/BarodaAdapter.js';

dotenv.config();
const TEST_DB_URL = process.env.ISOLATED_DATABASE_URL;
if (!TEST_DB_URL || !TEST_DB_URL.includes('mf_tracker_task4_isolated')) {
  throw new Error('ISOLATED_DATABASE_URL targeting mf_tracker_task4_isolated is required. Failing closed.');
}
const prisma = new PrismaClient({ datasources: { db: { url: TEST_DB_URL } } });

async function testAdapters() {
  console.log('Testing Adapters on mf_tracker_task4_isolated...');

  // Nippon
  const nipponAdapter = new NipponAdapter();
  const nipponResolved = await nipponAdapter.discoverSchemes(prisma, { allPlans: true });
  const nipponUnavailable = nipponResolved.filter(r => r.scheme.portfolioStatus === 'PORTFOLIO_UNAVAILABLE');
  console.log(`\nNippon Adapter:`);
  console.log(`  Total Resolved Schemes in WB: ${nipponResolved.length}`);
  console.log(`  Currently UNAVAILABLE in DB: ${nipponUnavailable.length}`);
  if (nipponUnavailable.length > 0) {
    console.log('  Sample unavailable schemes:');
    nipponUnavailable.slice(0, 5).forEach(u => console.log(`    - [${u.scheme.id}] ${u.scheme.schemeCode} | ${u.scheme.schemeName} | Sheet: ${u.sheetName}`));
  }

  // SBI
  const sbiAdapter = new SbiAdapter();
  const sbiResolved = await sbiAdapter.discoverSchemes(prisma, { allPlans: true });
  const sbiUnavailable = sbiResolved.filter(r => r.scheme.portfolioStatus === 'PORTFOLIO_UNAVAILABLE');
  console.log(`\nSBI Adapter:`);
  console.log(`  Total Resolved Schemes in WB: ${sbiResolved.length}`);
  console.log(`  Currently UNAVAILABLE in DB: ${sbiUnavailable.length}`);
  if (sbiUnavailable.length > 0) {
    console.log('  Sample unavailable schemes:');
    sbiUnavailable.slice(0, 5).forEach(u => console.log(`    - [${u.scheme.id}] ${u.scheme.schemeCode} | ${u.scheme.schemeName} | Sheet: ${u.sheetName}`));
  }

  // Baroda
  const barodaAdapter = new BarodaAdapter();
  const barodaResolved = await barodaAdapter.discoverSchemes(prisma, { allPlans: true });
  const barodaUnavailable = barodaResolved.filter(r => r.scheme.portfolioStatus === 'PORTFOLIO_UNAVAILABLE');
  console.log(`\nBaroda Adapter:`);
  console.log(`  Total Resolved Schemes in WB: ${barodaResolved.length}`);
  console.log(`  Currently UNAVAILABLE in DB: ${barodaUnavailable.length}`);
  if (barodaUnavailable.length > 0) {
    console.log('  Sample unavailable schemes:');
    barodaUnavailable.slice(0, 5).forEach(u => console.log(`    - [${u.scheme.id}] ${u.scheme.schemeCode} | ${u.scheme.schemeName} | Sheet: ${u.sheetName}`));
  }

  await prisma.$disconnect();
}

testAdapters().catch(console.error);
