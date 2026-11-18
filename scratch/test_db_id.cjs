const path = require('path');
const dotenv = require(path.resolve(__dirname, '../backend/node_modules/dotenv'));
dotenv.config({ path: path.resolve(__dirname, '../backend/.env') });

const { PrismaClient } = require(path.resolve(__dirname, '../backend/node_modules/@prisma/client'));
const prisma = new PrismaClient();

async function main() {
  const f1 = await prisma.mutualFund.findFirst({ where: { id: 143451 } });
  console.log('Fund with id 143451:', f1);

  const f2 = await prisma.mutualFund.findFirst({ where: { id: 142916 } });
  console.log('Fund with id 142916:', f2);

  const maxId = await prisma.mutualFund.aggregate({ _max: { id: true }, _count: { id: true } });
  console.log('Max ID and count:', maxId);

  await prisma.$disconnect();
}

main().catch(console.error);
