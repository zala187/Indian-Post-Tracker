const { PrismaClient } = require('../backend/node_modules/@prisma/client');
const prisma = new PrismaClient();

async function test() {
  const { resolveSchemeSourceAsync } = await import('../backend/src/scraper/sourceRegistry.js');

  const testCodes = [
    '122639', // PPFAS Flexi Cap (September 2026)
    '144646', // DSP Corporate Bond (October 2026)
    '153905', // Zerodha Nifty 50 ETF (October 2026)
    '118668', // Nippon Growth Mid Cap (September 2026)
  ];

  for (const code of testCodes) {
    const res = await resolveSchemeSourceAsync(code, prisma);
    console.log(`\nScheme ${code}: status=${res.status}`);
    if (res.config) {
      console.log(`  File: ${res.config.fileName}`);
      console.log(`  Sheet: ${res.config.sheetName}`);
      console.log(`  Month: ${res.config.defaultPortfolioMonth}`);
      console.log(`  AMC: ${res.config.amcName}`);
    } else {
      console.log(`  Reason: ${res.reason}`);
    }
  }

  await prisma.$disconnect();
}

test().catch(console.error);
