const { PrismaClient } = require('../backend/node_modules/@prisma/client');
const prisma = new PrismaClient();

async function checkDspEquity() {
  const dspAmc = await prisma.amc.findFirst({
    where: { name: { contains: 'DSP', mode: 'insensitive' } }
  });
  console.log('DSP AMC:', dspAmc);

  const allDspFunds = await prisma.mutualFund.findMany({
    where: { amcId: dspAmc.id }
  });
  console.log('Total DSP Funds in DB:', allDspFunds.length);

  const dspWithBm = allDspFunds.filter(f => f.benchmark !== null);
  console.log('DSP Funds with Benchmark in DB:', dspWithBm.length);

  const dspWithoutBm = allDspFunds.filter(f => f.benchmark === null);
  console.log('DSP Funds WITHOUT Benchmark in DB:', dspWithoutBm.length);

  // Group by category for those with BM and without BM
  const catWithBm = {};
  for (const f of dspWithBm) {
    catWithBm[f.category || 'Unknown'] = (catWithBm[f.category || 'Unknown'] || 0) + 1;
  }
  console.log('\nCategories WITH Benchmark (Total ' + dspWithBm.length + '):', catWithBm);

  const catWithoutBm = {};
  for (const f of dspWithoutBm) {
    catWithoutBm[f.category || 'Unknown'] = (catWithoutBm[f.category || 'Unknown'] || 0) + 1;
  }
  console.log('\nCategories WITHOUT Benchmark (Total ' + dspWithoutBm.length + '):', catWithoutBm);

  await prisma.$disconnect();
}

checkDspEquity().catch(err => {
  console.error(err);
  process.exit(1);
});
