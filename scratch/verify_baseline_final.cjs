const path = require('path');
const backendDir = 'C:\\Users\\zalam\\OneDrive\\Documents\\Anti\\Indian-Post-Tracker\\backend';
require(path.join(backendDir, 'node_modules/dotenv')).config({ path: path.join(backendDir, '.env') });
const { PrismaClient } = require(path.join(backendDir, 'node_modules/@prisma/client'));
const prisma = new PrismaClient();

async function main() {
  const mfCount = await prisma.mutualFund.count();
  const fhCount = await prisma.fundHolding.count();
  const secCount = await prisma.security.count();
  const bmCount = await prisma.mutualFund.count({ where: { benchmark: { not: null } } });
  const mgrCount = await prisma.mutualFund.count({ where: { fundManager: { not: null } } });
  const exitCount = await prisma.mutualFund.count({ where: { exitLoad: { not: null } } });

  console.log('--- DATABASE BASELINE VERIFICATION ---');
  console.log('Mutual Funds:', mfCount);
  console.log('Fund Holdings:', fhCount);
  console.log('Securities:', secCount);
  console.log('Funds with Benchmark:', bmCount);
  console.log('Funds with Fund Manager:', mgrCount);
  console.log('Funds with Exit Load:', exitCount);
  await prisma.$disconnect();
}
main();
