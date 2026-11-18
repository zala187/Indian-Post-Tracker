const path = require('path');
const { PrismaClient } = require(path.resolve(__dirname, '../backend/node_modules/@prisma/client'));

async function main() {
  const prisma = new PrismaClient();
  try {
    const codesGroup1 = ['131301', '131304', '131303', '131302', '131297', '131298', '131299', '131300'];
    const codesGroup2 = ['119226', '119222', '119224', '119223', '101306', '101304', '101305', '101303'];
    const codesGroup3 = ['135807', '135808', '135809', '135810', '135811', '135812'];

    const g1 = await prisma.mutualFund.findMany({
      where: { schemeCode: { in: codesGroup1 } },
      select: { schemeCode: true, schemeName: true, benchmark: true, amc: { select: { code: true } } }
    });
    console.log(`Group 1 (DSP CM) count in DB: ${g1.length}`);
    g1.forEach(f => console.log(`  ${f.schemeCode} | ${f.amc.code} | BM: [${f.benchmark}]`));

    const g2 = await prisma.mutualFund.findMany({
      where: { schemeCode: { in: codesGroup2 } },
      select: { schemeCode: true, schemeName: true, benchmark: true, amc: { select: { code: true } } }
    });
    console.log(`\nGroup 2 (DSP ST) count in DB: ${g2.length}`);
    g2.forEach(f => console.log(`  ${f.schemeCode} | ${f.amc.code} | BM: [${f.benchmark}]`));

    const g3 = await prisma.mutualFund.findMany({
      where: { schemeCode: { in: codesGroup3 } },
      select: { schemeCode: true, schemeName: true, benchmark: true, amc: { select: { code: true } } }
    });
    console.log(`\nGroup 3 (Tata Pharma) count in DB: ${g3.length}`);
    g3.forEach(f => console.log(`  ${f.schemeCode} | ${f.amc.code} | BM: [${f.benchmark}]`));

  } finally {
    await prisma.$disconnect();
  }
}

main();
