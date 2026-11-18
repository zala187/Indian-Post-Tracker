const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const [db] = await prisma.$queryRaw`SELECT current_database() as db_name`;
  console.log('=== VERIFYING DATABASE:', db.db_name, '===');

  const codes = ['122639', '118668', '118989', '119598', '119018'];
  const funds = await prisma.mutualFund.findMany({
    where: { schemeCode: { in: codes } },
    include: {
      amc: true,
      holdings: {
        include: { security: true },
        orderBy: { percentageOfNav: 'desc' }
      },
      syncLogs: {
        orderBy: { startedAt: 'desc' },
        take: 1
      }
    }
  });

  for (const f of funds) {
    console.log(`\n------------------------------------------------------------`);
    console.log(`Scheme Code:     ${f.schemeCode} (ID: ${f.id})`);
    console.log(`Scheme Name:     ${f.schemeName}`);
    console.log(`AMC:             ${f.amc.name} (${f.amc.code})`);
    console.log(`Category:        ${f.category}`);
    console.log(`Plan / Option:   ${f.planType} / ${f.optionType}`);
    console.log(`ISIN:            ${f.isin}`);
    console.log(`Status:          ${f.portfolioStatus}`);
    console.log(`AUM (Cr):        ₹${f.aumCrores} Cr`);
    console.log(`TER (%):         ${f.expenseRatio}%`);
    console.log(`Fund Manager:    ${f.fundManager}`);
    console.log(`Benchmark:       ${f.benchmark}`);
    console.log(`Exit Load:       ${f.exitLoad}`);
    console.log(`Holdings Count:  ${f.holdings.length}`);

    const sumWeights = f.holdings.reduce((acc, h) => acc + (h.percentageOfNav ? Number(h.percentageOfNav) : 0), 0);
    console.log(`Sum of Weights:  ${sumWeights.toFixed(2)}%`);

    console.log(`Top 5 Holdings:`);
    f.holdings.slice(0, 5).forEach((h, idx) => {
      console.log(`  ${idx + 1}. [${h.security.isin}] ${h.security.name} | ${h.security.assetType} | ${h.percentageOfNav}% | ₹${h.marketValueInInr} Cr`);
    });

    if (f.syncLogs.length > 0) {
      const log = f.syncLogs[0];
      console.log(`Latest Sync Log: Status=${log.status}, Records=${log.recordsProcessed}, Month=${log.portfolioMonth.toISOString().slice(0, 10)}, Source=${log.source}`);
    }
  }
}

main().catch(console.error).finally(() => prisma.$disconnect());
