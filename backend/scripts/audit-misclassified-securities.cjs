const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const targetCodes = [
  '122639', '118668', '118989', '119598', '119018',
  '147481', '143269', '148958', '119727', '119721',
  '118778', '118650', '118759', '119133', '141808'
];

async function main() {
  const funds = await prisma.mutualFund.findMany({
    where: { schemeCode: { in: targetCodes } },
    select: { id: true }
  });
  const fundIds = funds.map(f => f.id);

  const holdings = await prisma.fundHolding.findMany({
    where: { mutualFundId: { in: fundIds } },
    include: { security: true }
  });

  const secMap = new Map();
  for (const h of holdings) {
    if (!secMap.has(h.security.id)) {
      secMap.set(h.security.id, h.security);
    }
  }

  console.log(`Auditing ${secMap.size} unique securities across 15 funds:`);

  const misclassified = [];
  for (const s of secMap.values()) {
    // Check if debt but marked as equity
    if (s.assetType === 'EQUITY') {
      const isGsec = s.isin.startsWith('IN00');
      const isDebtInName = /\(\d{2}\/\d{2}\/\d{4}\)|\bTbill\b|\bBond\b|\bNCD\b|\bDebenture\b|\bCP\b/i.test(s.name);
      const isDebtIsin = /^INE[A-Z0-9]{3}1[4-9]/.test(s.isin);

      if (isGsec || isDebtInName || isDebtIsin) {
        misclassified.push(s);
      }
    }
  }

  console.log(`Misclassified as EQUITY (actually DEBT): ${misclassified.length}`);
  for (const s of misclassified) {
    console.log(` - ${s.isin} | ${s.name} | Current: ${s.assetType}`);
  }
}

main().catch(console.error).finally(() => prisma.$disconnect());
