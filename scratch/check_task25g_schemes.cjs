const { PrismaClient } = require('../backend/node_modules/@prisma/client');
const prisma = new PrismaClient({
  datasources: { db: { url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker?schema=public' } }
});

async function check() {
  const schemeCodes = [
    '122639', // PPFAS Flexi Cap
    '143269', // PPFAS Liquid
    '147481', // PPFAS ELSS
    '148958', // PPFAS Conservative Hybrid
    '118989', // HDFC Mid Cap
    '119018', // HDFC Large Cap / Top 100
    '118668', // Nippon Growth Mid Cap
    '118778', // Nippon Small Cap
    '118784', // Nippon Multi Cap
    '118759', // Nippon Pharma
    '119598', // SBI Large Cap
    '119721', // SBI Large & Mid Cap
    '119727', // SBI Focused
    '119133', // Groww Large Cap
    '141808', // Groww ELSS
    '119533'  // Motilal Nasdaq 100 FoF
  ];

  const funds = await prisma.mutualFund.findMany({
    where: { schemeCode: { in: schemeCodes } },
    select: {
      id: true,
      schemeCode: true,
      schemeName: true,
      portfolioStatus: true,
      aumCrores: true,
      benchmark: true,
      fundManager: true,
      exitLoad: true
    }
  });

  console.log(`Found ${funds.length} primary verified funds:\n`);
  for (const f of funds) {
    console.log(`[Scheme ${f.schemeCode}] ${f.schemeName}`);
    console.log(`  - AUM:         ₹${f.aumCrores} Cr`);
    console.log(`  - Benchmark:   ${f.benchmark || 'NULL'}`);
    console.log(`  - Manager:     ${f.fundManager || 'NULL'}`);
    console.log(`  - Exit Load:   ${f.exitLoad ? (f.exitLoad.length > 60 ? f.exitLoad.slice(0, 60) + '...' : f.exitLoad) : 'NULL'}`);
    console.log('');
  }
}

check().catch(console.error).finally(() => prisma.$disconnect());
