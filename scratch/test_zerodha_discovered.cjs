const { ZerodhaAdapter } = require('../backend/src/scraper/adapters/ZerodhaAdapter.js');
const { PrismaClient } = require('../backend/node_modules/@prisma/client');
const prisma = new PrismaClient();

async function test() {
  const adapter = new ZerodhaAdapter();
  const schemes = await adapter.discoverSchemes(prisma, { allPlans: true });
  console.log(`Zerodha discovered candidates: ${schemes.length}`);
  for (const s of schemes) {
    console.log(`  ${s.scheme.schemeCode} | ${s.fileName.padEnd(35)} | ${s.scheme.schemeName}`);
  }
}

test().catch(console.error).finally(() => prisma.$disconnect());
