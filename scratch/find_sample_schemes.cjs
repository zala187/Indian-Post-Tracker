const path = require('path');
const { PrismaClient } = require(path.resolve(__dirname, '../backend/node_modules/@prisma/client'));

async function findSampleSchemes() {
  const prisma = new PrismaClient({
    datasources: { db: { url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker?schema=public' } }
  });

  try {
    const groww = await prisma.mutualFund.findMany({
      where: { amc: { code: 'groww-mf' }, portfolioStatus: 'PORTFOLIO_VERIFIED' },
      take: 2,
      select: { schemeCode: true, schemeName: true }
    });
    console.log('Groww verified schemes:', groww);

    const dsp = await prisma.mutualFund.findMany({
      where: { amc: { code: 'dsp-mf' }, portfolioStatus: 'PORTFOLIO_VERIFIED' },
      take: 2,
      select: { schemeCode: true, schemeName: true }
    });
    console.log('DSP verified schemes:', dsp);

    const samco = await prisma.mutualFund.findMany({
      where: { amc: { code: 'samco-mf' }, portfolioStatus: 'PORTFOLIO_VERIFIED' },
      take: 2,
      select: { schemeCode: true, schemeName: true }
    });
    console.log('Samco verified schemes:', samco);

    const quantum = await prisma.mutualFund.findMany({
      where: { amc: { code: 'quantum-mf' }, portfolioStatus: 'PORTFOLIO_VERIFIED' },
      take: 2,
      select: { schemeCode: true, schemeName: true }
    });
    console.log('Quantum verified schemes:', quantum);

  } catch (err) {
    console.error('Error:', err);
  } finally {
    await prisma.$disconnect();
  }
}

findSampleSchemes();
