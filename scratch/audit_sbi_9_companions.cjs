const { PrismaClient } = require('../backend/node_modules/@prisma/client');
const prisma = new PrismaClient();

async function auditSbiCompanions() {
  console.log('======================================================================');
  console.log('             AUDIT OF 9 SBI COMPANION BENCHMARK RECORDS               ');
  console.log('======================================================================\n');

  const parents = [
    { code: '119598', name: 'SBI Large Cap Fund', benchmark: 'BSE 100 TRI' },
    { code: '119721', name: 'SBI LARGE & MIDCAP FUND', benchmark: 'NIFTY LARGE MIDCAP 250 TRI' },
    { code: '119727', name: 'SBI FOCUSED FUND', benchmark: 'BSE 500 TRI' }
  ];

  for (const p of parents) {
    const parentFund = await prisma.mutualFund.findUnique({
      where: { schemeCode: p.code },
      select: { id: true, schemeCode: true, schemeName: true, planType: true, optionType: true, benchmark: true, isin: true, portfolioStatus: true }
    });
    console.log(`\nParent Scheme: [${p.code}] ${parentFund.schemeName} (${parentFund.planType} - ${parentFund.optionType})`);
    console.log(`  Benchmark: ${parentFund.benchmark}, ISIN: ${parentFund.isin}, Status: ${parentFund.portfolioStatus}`);

    const companions = await prisma.mutualFund.findMany({
      where: {
        amcId: parentFund.id ? undefined : undefined,
        amc: { code: 'sbi-mf' },
        schemeName: parentFund.schemeName,
        id: { not: parentFund.id }
      },
      select: { id: true, schemeCode: true, schemeName: true, planType: true, optionType: true, benchmark: true, isin: true, portfolioStatus: true }
    });

    console.log(`  Companions (${companions.length}):`);
    console.table(companions.map(c => ({
      code: c.schemeCode,
      name: c.schemeName,
      plan: c.planType,
      option: c.optionType,
      isin: c.isin,
      benchmark: c.benchmark,
      parentCode: p.code,
      status: c.portfolioStatus
    })));
  }
}

auditSbiCompanions().catch(console.error).finally(() => prisma.$disconnect());
