const path = require('path');
const dotenv = require(path.resolve(__dirname, '../backend/node_modules/dotenv'));
dotenv.config({ path: path.resolve(__dirname, '../backend/.env') });

const { PrismaClient } = require(path.resolve(__dirname, '../backend/node_modules/@prisma/client'));
const prisma = new PrismaClient();

async function main() {
  const funds = await prisma.mutualFund.findMany({
    where: {
      schemeCode: { in: ['142916', '143451'] }
    },
    include: {
      amc: true
    }
  });

  console.log('Funds found:', funds.length);
  for (const f of funds) {
    console.log({
      id: f.id,
      schemeCode: f.schemeCode,
      schemeName: f.schemeName,
      isin: f.isin,
      isinLength: f.isin ? f.isin.length : 0,
      isinChars: f.isin ? Array.from(f.isin).map(c => c.charCodeAt(0)) : [],
      planType: f.planType,
      optionType: f.optionType,
      latestNav: f.latestNav,
      navDate: f.navDate
    });
  }

  // Also search for ISIN 'INF204KB1XN0'
  const byIsin = await prisma.mutualFund.findMany({
    where: {
      isin: 'INF204KB1XN0'
    }
  });
  console.log('\nSearch by ISIN INF204KB1XN0 count:', byIsin.length);
  for (const f of byIsin) {
    console.log('  ->', f.schemeCode, f.schemeName, f.isin);
  }

  await prisma.$disconnect();
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
