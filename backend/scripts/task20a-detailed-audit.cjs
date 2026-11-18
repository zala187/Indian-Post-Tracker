const fs = require('fs');
const path = require('path');
const xlsx = require('../node_modules/xlsx');
const { PrismaClient } = require('../node_modules/@prisma/client');

const prisma = new PrismaClient({
  datasources: {
    db: { url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker_v2?schema=public' }
  }
});

const baseDataDir = path.resolve(__dirname, '../data/verified-disclosures');

async function generateFullAudit() {
  const funds = await prisma.mutualFund.findMany({
    where: { portfolioStatus: 'PORTFOLIO_VERIFIED' },
    include: {
      amc: true,
      holdings: { orderBy: { id: 'asc' } },
      syncLogs: { orderBy: { id: 'desc' }, take: 1 }
    },
    orderBy: { schemeCode: 'asc' }
  });

  console.log(`Auditing ${funds.length} verified funds...`);

  const results = [];
  let totalColAum = 0;
  let totalHoldingsMval = 0;

  for (let i = 0; i < funds.length; i++) {
    const f = funds[i];
    const mvalSumInr = f.holdings.reduce((s, h) => s + Number(h.marketValueInInr), 0);
    const mvalCr = mvalSumInr / 1e7;
    const colAum = f.aumCrores !== null ? Number(f.aumCrores) : null;
    const pctSum = f.holdings.reduce((s, h) => s + Number(h.percentageOfNav), 0);

    totalHoldingsMval += mvalCr;
    if (colAum !== null) totalColAum += colAum;

    results.push({
      idx: i + 1,
      schemeCode: f.schemeCode,
      schemeName: f.schemeName,
      amc: f.amc.name,
      isin: f.isin,
      holdingsCount: f.holdings.length,
      pctSum: pctSum.toFixed(3),
      colAum: colAum !== null ? colAum.toFixed(2) : 'null',
      mvalCr: mvalCr.toFixed(2),
      diff: colAum !== null ? (mvalCr - colAum).toFixed(2) : 'N/A'
    });
  }

  console.log('Results compiled:');
  console.log('Total Holdings Market Value (Cr):', totalHoldingsMval.toFixed(2));
  console.log('Total Column aumCrores (where not null):', totalColAum.toFixed(2));

  fs.writeFileSync(path.resolve(__dirname, 'task20a_detailed_audit.json'), JSON.stringify(results, null, 2));
  console.log('Saved to task20a_detailed_audit.json');

  await prisma.$disconnect();
}

generateFullAudit().catch(e => {
  console.error(e);
  process.exit(1);
});
