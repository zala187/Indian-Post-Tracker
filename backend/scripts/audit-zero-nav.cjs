const path = require('path');
const { PrismaClient } = require(path.resolve(__dirname, '../node_modules/@prisma/client'));
const prisma = new PrismaClient();

async function checkZeroNav() {
  const zeroNavFunds = await prisma.mutualFund.findMany({
    where: {
      portfolioStatus: 'PORTFOLIO_VERIFIED',
      latestNav: 0
    },
    select: {
      schemeCode: true,
      schemeName: true,
      planType: true,
      optionType: true,
      navDate: true,
      amc: { select: { code: true } }
    },
    take: 10
  });

  console.log(`Verified schemes with NAV = 0: ${zeroNavFunds.length} sample:`);
  for (const f of zeroNavFunds) {
    console.log(`  - ${f.schemeCode}: ${f.schemeName} (${f.planType} ${f.optionType}) | NAV Date: ${f.navDate?.toISOString().split('T')[0]} | AMC: ${f.amc.code}`);
  }

  // Check in raw AMFI NAV feed file
  const navAllPath = path.resolve(__dirname, '../data/verified-disclosures/NAVAll.txt');
  if (fs.existsSync(navAllPath)) {
    const rawNav = fs.readFileSync(navAllPath, 'utf8');
    const sampleCode = zeroNavFunds[0]?.schemeCode;
    if (sampleCode) {
      const match = rawNav.split('\n').find(l => l.startsWith(sampleCode));
      console.log(`\nRaw NAVAll.txt line for sample code ${sampleCode}:`, match);
    }
  }

  await prisma.$disconnect();
}

checkZeroNav().catch(console.error);
