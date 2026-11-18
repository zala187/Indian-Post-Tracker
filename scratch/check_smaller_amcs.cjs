const path = require('path');
const backendDir = 'C:\\Users\\zalam\\OneDrive\\Documents\\Anti\\Indian-Post-Tracker\\backend';
require(path.join(backendDir, 'node_modules/dotenv')).config({ path: path.join(backendDir, '.env') });
const { PrismaClient } = require(path.join(backendDir, 'node_modules/@prisma/client'));
const prisma = new PrismaClient();

async function main() {
  const amcs = ['hdfc-mf', 'motilal-oswal-mf', 'monarch-mf', 'capitalmind-mf', 'quantum-mf'];
  for (const c of amcs) {
    const list = await prisma.mutualFund.findMany({
      where: { amc: { code: c }, benchmark: { not: null } },
      select: {
        schemeCode: true,
        schemeName: true,
        planType: true,
        optionType: true,
        benchmark: true
      },
      orderBy: { schemeCode: 'asc' }
    });
    console.log(`\nAMC: ${c} (${list.length} schemes)`);
    console.table(list);
  }
  await prisma.$disconnect();
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
