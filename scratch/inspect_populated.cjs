const { PrismaClient } = require('../backend/node_modules/@prisma/client');
const prisma = new PrismaClient();

async function inspectPopulated() {
  const funds = await prisma.mutualFund.findMany({
    where: { fundManager: { not: null } },
    select: {
      id: true,
      schemeCode: true,
      schemeName: true,
      benchmark: true,
      fundManager: true,
      exitLoad: true,
      amc: { select: { code: true } }
    }
  });
  console.log(`Populated funds (${funds.length}):`);
  console.table(funds.map(f => ({
    code: f.schemeCode,
    name: f.schemeName.slice(0, 30),
    bench: (f.benchmark || '').slice(0, 25),
    mgr: (f.fundManager || '').slice(0, 25),
    load: (f.exitLoad || '').slice(0, 30),
    amc: f.amc.code
  })));
}

inspectPopulated().catch(console.error).finally(() => prisma.$disconnect());
