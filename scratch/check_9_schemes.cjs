const { PrismaClient } = require('../backend/node_modules/@prisma/client');
const prisma = new PrismaClient();

async function check9() {
  const codes = ['152378', '152914', '153905', '114032', '149591', '129332', '149257', '105952', '149021'];
  for (const c of codes) {
    const f = await prisma.mutualFund.findUnique({
      where: { schemeCode: c },
      include: { amc: true, _count: { select: { holdings: true } } }
    });
    if (f) {
      console.log(`${c} | ${f.amc.code} | status: ${f.portfolioStatus} | holdings: ${f._count.holdings} | ${f.schemeName}`);
    } else {
      console.log(`${c} | NOT FOUND`);
    }
  }
  await prisma.$disconnect();
}
check9();
