const path = require('path');
const { PrismaClient } = require(path.resolve(__dirname, '../backend/node_modules/@prisma/client'));

async function main() {
  const prisma = new PrismaClient();
  try {
    const amcs = await prisma.amc.findMany({
      where: { code: { in: ['dsp-mf', 'tata-mf'] } },
      select: { id: true, code: true, name: true }
    });
    console.log('AMCs:', amcs);

    // Also check current AMC IDs of the 22 schemes
    const funds = await prisma.mutualFund.findMany({
      where: {
        schemeCode: {
          in: [
            '131301', '131304', '131303', '131302', '131297', '131298', '131299', '131300',
            '119226', '119222', '119224', '119223', '101306', '101304', '101305', '101303',
            '135807', '135808', '135809', '135810', '135811', '135812'
          ]
        }
      },
      select: { schemeCode: true, amcId: true, amc: { select: { code: true } } }
    });

    console.log('Sample scheme amc_ids in DB:');
    const amcDist = {};
    funds.forEach(f => {
      amcDist[f.amc.code] = { amcId: f.amcId, count: (amcDist[f.amc.code]?.count || 0) + 1 };
    });
    console.log(amcDist);

  } finally {
    await prisma.$disconnect();
  }
}

main();
