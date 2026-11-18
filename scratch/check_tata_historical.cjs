const path = require('path');
const backendDir = 'C:\\Users\\zalam\\OneDrive\\Documents\\Anti\\Indian-Post-Tracker\\backend';
require(path.join(backendDir, 'node_modules/dotenv')).config({ path: path.join(backendDir, '.env') });
const { PrismaClient } = require(path.join(backendDir, 'node_modules/@prisma/client'));
const prisma = new PrismaClient();

async function main() {
  const tataHistorical = await prisma.mutualFund.findMany({
    where: {
      amc: { code: 'tata-mf' },
      OR: [
        { schemeName: { contains: 'April 2026', mode: 'insensitive' } },
        { schemeName: { contains: 'Quant', mode: 'insensitive' } }
      ]
    },
    select: {
      id: true,
      schemeCode: true,
      schemeName: true,
      planType: true,
      optionType: true,
      benchmark: true
    },
    orderBy: { schemeCode: 'asc' }
  });
  console.log(`Found ${tataHistorical.length} Tata historical funds:`);
  console.table(tataHistorical);
  await prisma.$disconnect();
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
