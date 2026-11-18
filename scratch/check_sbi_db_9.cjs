const path = require('path');
const backendDir = 'C:\\Users\\zalam\\OneDrive\\Documents\\Anti\\Indian-Post-Tracker\\backend';
require(path.join(backendDir, 'node_modules/dotenv')).config({ path: path.join(backendDir, '.env') });
const { PrismaClient } = require(path.join(backendDir, 'node_modules/@prisma/client'));
const prisma = new PrismaClient();

async function main() {
  const codes = [
    '119585', '103504', '103616', // Large Cap
    '119720', '101530', '103024', // Large & Midcap
    '119834', '102765', '102756'  // Focused
  ];
  const funds = await prisma.mutualFund.findMany({
    where: { schemeCode: { in: codes } },
    select: { schemeCode: true, schemeName: true, planType: true, optionType: true, benchmark: true, fundManager: true, exitLoad: true }
  });
  console.log('SBI 9 Companion Funds in DB:');
  console.table(funds);
  await prisma.$disconnect();
}
main();
