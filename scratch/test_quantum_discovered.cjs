const { QuantumAdapter } = require('../backend/src/scraper/adapters/QuantumAdapter.js');
const { PrismaClient } = require('../backend/node_modules/@prisma/client');
const prisma = new PrismaClient();

async function test() {
  const adapter = new QuantumAdapter();
  const schemes = await adapter.discoverSchemes(prisma, { allPlans: true });
  console.log(`Quantum discovered candidates: ${schemes.length}`);
  for (const s of schemes) {
    console.log(`  ${s.scheme.schemeCode} | ${s.sheetName.padEnd(8)} | ${s.scheme.schemeName}`);
  }
}

test().catch(console.error).finally(() => prisma.$disconnect());
