const path = require('path');
const dotenv = require(path.resolve(__dirname, '../backend/node_modules/dotenv'));
dotenv.config({ path: path.resolve(__dirname, '../backend/.env') });
const { PrismaClient } = require(path.resolve(__dirname, '../backend/node_modules/@prisma/client'));

const prisma = new PrismaClient();

const targetCodes = [
  // Tata (4)
  '119421', '101986', '101847', '119424',
  // DSP (6)
  '103349', '103348', '103347', '119125', '119124', '119123',
  // Baroda (4)
  '148475', '148474', '148472', '148471',
  // Helios (4)
  '152137', '152135', '152138', '152136',
  // Quantum (4)
  '103491', '103490', '141068', '141069',
  // Samco (2)
  '151753', '151752',
  // Zerodha (1)
  '152327',
  // Capitalmind (2)
  '153739', '153738',
  // Monarch (4)
  '154705', '154706', '154711', '154710'
];

async function main() {
  try {
    const funds = await prisma.mutualFund.findMany({
      where: { schemeCode: { in: targetCodes } },
      select: {
        schemeCode: true,
        isin: true,
        schemeName: true,
        planType: true,
        optionType: true,
        fundManager: true,
        exitLoad: true,
        benchmark: true,
        portfolioStatus: true
      },
      orderBy: { schemeCode: 'asc' }
    });

    console.log(`Found ${funds.length} of ${targetCodes.length} schemes in mf_tracker.`);
    const nonNullMgr = funds.filter(f => f.fundManager !== null);
    const nonNullExit = funds.filter(f => f.exitLoad !== null);
    console.log(`Schemes with existing non-NULL fundManager: ${nonNullMgr.length}`);
    console.log(`Schemes with existing non-NULL exitLoad: ${nonNullExit.length}`);

    funds.forEach(f => {
      console.log(f.schemeCode, f.isin, (f.planType + ' ' + f.optionType).padEnd(16), 'MGR:', f.fundManager, 'EXIT:', f.exitLoad ? f.exitLoad.slice(0, 30) : null);
    });

  } catch (err) {
    console.error('ERROR:', err);
  } finally {
    await prisma.$disconnect();
  }
}

main();
