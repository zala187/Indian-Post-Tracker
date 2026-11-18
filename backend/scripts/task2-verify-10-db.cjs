const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const codes = [
    '147481', '143269', '148958', '119727', '119721',
    '118778', '118650', '118759', '119133', '141808'
  ];

  const funds = await prisma.mutualFund.findMany({
    where: { schemeCode: { in: codes } },
    include: {
      amc: true,
      holdings: {
        include: { security: true }
      },
      syncLogs: {
        orderBy: { startedAt: 'desc' },
        take: 1
      }
    },
    orderBy: { schemeCode: 'asc' }
  });

  console.log(`=== POST-INGESTION VERIFICATION FOR ${funds.length} SCHEMES IN mf_tracker_v2 ===\n`);

  for (const f of funds) {
    const sumWeights = f.holdings.reduce((acc, h) => acc + Number(h.percentageOfNav || 0), 0);
    const log = f.syncLogs[0];

    console.log(`------------------------------------------------------------`);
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
    console.log(`Sum of Weights:  ${sumWeights.toFixed(2)}%`);
    if (log) {
      console.log(`Provenance Log:  ID=${log.id} | Month=${log.portfolioMonth.toISOString().slice(0, 10)} | StartedAt=${log.startedAt.toISOString()}`);
      console.log(`  Source String: ${log.source}`);
    }
  }
}

main().catch(console.error).finally(() => prisma.$disconnect());
