const path = require('path');
const backendDir = 'C:\\Users\\zalam\\OneDrive\\Documents\\Anti\\Indian-Post-Tracker\\backend';
require(path.join(backendDir, 'node_modules/dotenv')).config({ path: path.join(backendDir, '.env') });
const { PrismaClient } = require(path.join(backendDir, 'node_modules/@prisma/client'));
const prisma = new PrismaClient();

async function main() {
  console.log('--- INSPECTING SUSPICIOUS GROWW BENCHMARKS ---');
  const growwFunds = await prisma.mutualFund.findMany({
    where: {
      amc: { code: 'groww-mf' },
      OR: [
        { benchmark: { contains: 'GROWW' } },
        { benchmark: { contains: 'CRISIL' } },
        { benchmark: { contains: '+' } },
        { benchmark: { contains: '(' } }
      ]
    },
    select: {
      id: true,
      schemeCode: true,
      schemeName: true,
      benchmark: true
    }
  });

  console.table(growwFunds);

  await prisma.$disconnect();
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
