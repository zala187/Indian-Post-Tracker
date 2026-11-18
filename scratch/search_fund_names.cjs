const { PrismaClient } = require('../backend/node_modules/@prisma/client');
const prisma = new PrismaClient();

async function searchByName() {
  const names = [
    'Groww Total Market',
    'Groww Nifty Non-Cyclical',
    'Zerodha Nifty 50 ETF',
    'Motilal Oswal Nasdaq 100',
    'Motilal Oswal Nasdaq Q-50',
    'Nippon India Japan Equity',
    'DSP Global Innovation',
    'DSP World Gold',
    'Bandhan US Equity'
  ];

  for (const n of names) {
    const funds = await prisma.mutualFund.findMany({
      where: { schemeName: { contains: n, mode: 'insensitive' } },
      select: { id: true, schemeCode: true, schemeName: true, portfolioStatus: true, amc: { select: { code: true } } }
    });
    console.log(`\n=== Pattern: "${n}" (${funds.length} found) ===`);
    funds.forEach(f => console.log(`  ${f.id} | ${f.schemeCode} | ${f.portfolioStatus} | ${f.amc.code} | ${f.schemeName}`));
  }
  await prisma.$disconnect();
}
searchByName();
