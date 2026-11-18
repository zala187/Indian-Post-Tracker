const { PrismaClient } = require('../backend/node_modules/@prisma/client');
const prisma = new PrismaClient({
  datasources: { db: { url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker?schema=public' } }
});

async function analyze() {
  const verifiedFunds = await prisma.mutualFund.findMany({
    where: { portfolioStatus: 'PORTFOLIO_VERIFIED' },
    select: {
      id: true,
      schemeCode: true,
      schemeName: true,
      benchmark: true,
      fundManager: true,
      exitLoad: true,
      amc: { select: { code: true, name: true } }
    },
    orderBy: { id: 'asc' }
  });

  console.log(`Total Verified Schemes: ${verifiedFunds.length}`);
  const missingBench = verifiedFunds.filter(f => !f.benchmark);
  const missingMgr = verifiedFunds.filter(f => !f.fundManager);
  const missingExit = verifiedFunds.filter(f => !f.exitLoad);

  console.log(`Missing Benchmark:   ${missingBench.length} / ${verifiedFunds.length}`);
  console.log(`Missing Fund Manager:${missingMgr.length} / ${verifiedFunds.length}`);
  console.log(`Missing Exit Load:   ${missingExit.length} / ${verifiedFunds.length}`);

  // Breakdown by AMC
  const byAmc = {};
  for (const f of verifiedFunds) {
    const code = f.amc.code;
    if (!byAmc[code]) {
      byAmc[code] = { name: f.amc.name, total: 0, hasBench: 0, hasMgr: 0, hasExit: 0 };
    }
    byAmc[code].total++;
    if (f.benchmark) byAmc[code].hasBench++;
    if (f.fundManager) byAmc[code].hasMgr++;
    if (f.exitLoad) byAmc[code].hasExit++;
  }

  console.log('\n--- VERIFIED SCHEMES METADATA BY AMC ---');
  console.table(byAmc);

  // Print schemes that have Benchmark but missing Manager/Exit Load
  const sampleMissingMgr = missingMgr.slice(0, 10);
  console.log('\nSample Schemes Missing Manager/Exit Load:');
  for (const s of sampleMissingMgr) {
    console.log(`- [${s.schemeCode}] ${s.schemeName} (${s.amc.code}) | Bench: ${s.benchmark || 'NULL'}`);
  }
}

analyze().catch(console.error).finally(() => prisma.$disconnect());
