const path = require('path');
const backendDir = 'C:\\Users\\zalam\\OneDrive\\Documents\\Anti\\Indian-Post-Tracker\\backend';
require(path.join(backendDir, 'node_modules/dotenv')).config({ path: path.join(backendDir, '.env') });
const { PrismaClient } = require(path.join(backendDir, 'node_modules/@prisma/client'));
const prisma = new PrismaClient();

async function main() {
  const constantMaturity = await prisma.mutualFund.findMany({
    where: { schemeName: { contains: '10 year Constant Maturity', mode: 'insensitive' } },
    select: { schemeCode: true, schemeName: true, benchmark: true }
  });
  console.log('DSP Constant Maturity Schemes in DB:');
  console.table(constantMaturity);

  const shortTerm = await prisma.mutualFund.findMany({
    where: {
      schemeName: { contains: 'DSP Short Term Fund', mode: 'insensitive' }
    },
    select: { schemeCode: true, schemeName: true, benchmark: true }
  });
  console.log('DSP Short Term Schemes in DB:');
  console.table(shortTerm);
  await prisma.$disconnect();
}
main();
