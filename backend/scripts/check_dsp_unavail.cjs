const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient({
  datasources: { db: { url: 'postgresql://postgres:7043@localhost:5432/mf_tracker_task4_isolated?schema=public' } }
});

async function main() {
  const dspUnavail = await prisma.mutualFund.findMany({
    where: { amc: { code: 'dsp-mf' }, portfolioStatus: 'PORTFOLIO_UNAVAILABLE' },
    select: { id: true, schemeCode: true, schemeName: true, isin: true }
  });
  console.log('DSP unavailable funds count:', dspUnavail.length);
  const byName = {};
  for (const f of dspUnavail) {
    byName[f.schemeName] = (byName[f.schemeName] || 0) + 1;
  }
  console.log('DSP unavailable scheme names:', JSON.stringify(byName, null, 2));

  await prisma.$disconnect();
}

main().catch(console.error);
