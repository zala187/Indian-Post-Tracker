const { PrismaClient } = require('../backend/node_modules/@prisma/client');
const prisma = new PrismaClient();

async function check() {
  const codes = ['150774', '148818', '145244', '152378', '152914', '153905', '114032', '149591', '129332', '149257', '105952', '149021'];
  for (const c of codes) {
    const f = await prisma.mutualFund.findUnique({
      where: { schemeCode: c },
      include: {
        amc: true,
        _count: { select: { holdings: true } }
      }
    });
    if (f) {
      console.log(`Scheme ${c}: ${f.schemeName} | Status: ${f.portfolioStatus} | Holdings: ${f._count.holdings} | AMC: ${f.amc.code}`);
    } else {
      console.log(`Scheme ${c}: NOT FOUND IN DB`);
    }
  }
  await prisma.$disconnect();
}

check().catch(console.error);
