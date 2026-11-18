const path = require('path');
const { PrismaClient } = require(path.resolve(__dirname, '../backend/node_modules/@prisma/client'));

async function checkQuantumSample() {
  const prisma = new PrismaClient({
    datasources: { db: { url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker?schema=public' } }
  });

  try {
    const fund = await prisma.mutualFund.findUnique({
      where: { schemeCode: '134494' },
      include: {
        amc: true,
        holdings: { include: { security: true } },
        syncLogs: { orderBy: { startedAt: 'desc' }, take: 1 }
      }
    });

    console.log('Quantum Dynamic Term Fund:');
    console.log(`  Scheme Code:         ${fund.schemeCode}`);
    console.log(`  Scheme Name:         ${fund.schemeName}`);
    console.log(`  AMC:                 ${fund.amc.name}`);
    console.log(`  Portfolio Status:    ${fund.portfolioStatus}`);
    console.log(`  Holdings Count:      ${fund.holdings.length}`);
    let sumMv = 0;
    let sumWeight = 0;
    fund.holdings.forEach(h => {
      sumMv += Number(h.marketValueInInr);
      sumWeight += Number(h.percentageOfNav);
    });
    console.log(`  Total Holdings MV:   ₹${(sumMv/10000000).toFixed(2)} Cr`);
    console.log(`  Stated Scheme AUM:   ₹${fund.aumCrores ? Number(fund.aumCrores).toFixed(2) : 'NULL'} Cr`);
    console.log(`  Holdings Weight Sum: ${sumWeight.toFixed(2)}%`);
    console.log(`  Portfolio Month:     ${fund.holdings[0]?.portfolioMonth?.toISOString().split('T')[0]}`);
    console.log(`  Source Document:     ${fund.syncLogs[0]?.source}`);

  } catch (err) {
    console.error('Error:', err);
  } finally {
    await prisma.$disconnect();
  }
}

checkQuantumSample();
