const { PrismaClient } = require('../backend/node_modules/@prisma/client');
const prisma = new PrismaClient();

async function testLookup(identifier) {
  const strId = String(identifier).trim();
  const numericId = parseInt(strId, 10);
  const isNumeric = !isNaN(numericId) && String(numericId) === strId;

  const where = isNumeric
    ? {
        OR: [
          { id: numericId },
          { schemeCode: strId },
        ],
      }
    : {
        OR: [
          { schemeCode: strId },
          { isin: strId },
        ],
      };

  const fund = await prisma.mutualFund.findFirst({
    where,
    include: {
      amc: true,
    },
  });

  return fund ? { id: fund.id, schemeCode: fund.schemeCode, isin: fund.isin, name: fund.schemeName } : null;
}

async function run() {
  console.log('Testing numeric ID 1:', await testLookup(1));
  console.log('Testing schemeCode 122639:', await testLookup('122639'));
  console.log('Testing ISIN INF879O01068:', await testLookup('INF879O01068'));
  console.log('Testing invalid xyz:', await testLookup('xyz'));
}

run().catch(console.error).finally(() => prisma.$disconnect());
