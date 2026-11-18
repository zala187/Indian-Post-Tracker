const { PrismaClient } = require('../backend/node_modules/@prisma/client');
const prisma = new PrismaClient();

async function check() {
  const codes = ['150774', '148818', '145244', '154706', '144414', '118671'];
  for (const c of codes) {
    const f = await prisma.mutualFund.findUnique({ where: { schemeCode: c } });
    console.log(c, f ? `${f.schemeName} (${f.portfolioStatus})` : 'NOT FOUND IN DB');
  }
  await prisma.$disconnect();
}
check();
