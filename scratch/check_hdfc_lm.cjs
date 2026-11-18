const path = require('path');
const backendDir = 'C:\\Users\\zalam\\OneDrive\\Documents\\Anti\\Indian-Post-Tracker\\backend';
require(path.join(backendDir, 'node_modules/dotenv')).config({ path: path.join(backendDir, '.env') });
const { PrismaClient } = require(path.join(backendDir, 'node_modules/@prisma/client'));
const prisma = new PrismaClient();

async function main() {
  const hdfcLm = await prisma.mutualFund.findMany({
    where: { schemeCode: { in: ['130496', '130497', '130498', '130499'] } }
  });
  console.log('HDFC Large & Mid Cap Fund records:');
  console.log(hdfcLm);

  const motilalQ50 = await prisma.mutualFund.findMany({
    where: { schemeCode: '149438' }
  });
  console.log('\nMotilal Q50 record:');
  console.log(motilalQ50);

  await prisma.$disconnect();
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
