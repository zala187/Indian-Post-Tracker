const fs = require('fs');
const path = require('path');
const xlsx = require('../node_modules/xlsx');
const { PrismaClient } = require('../node_modules/@prisma/client');

const prisma = new PrismaClient({
  datasources: {
    db: {
      url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker_v2?schema=public'
    }
  }
});

async function verifyAllFive() {
  const codes = ['152033', '153693', '150187', '150264', '150387'];

  for (const c of codes) {
    const fund = await prisma.mutualFund.findUnique({
      where: { schemeCode: c },
      include: {
        amc: true,
        holdings: { include: { security: true }, orderBy: { id: 'asc' } },
        syncLogs: { orderBy: { id: 'desc' }, take: 1 }
      }
    });

    console.log(`\n================================================================`);
    console.log(`[${fund.schemeCode}] ${fund.schemeName}`);
    console.log(`================================================================`);
    console.log(`AMC: ${fund.amc.name} | ISIN: ${fund.isin} | Status: ${fund.portfolioStatus}`);
    console.log(`Holdings Count: ${fund.holdings.length}`);
    const pctSum = fund.holdings.reduce((s, h) => s + Number(h.percentageOfNav), 0);
    const mvalSum = fund.holdings.reduce((s, h) => s + Number(h.marketValueInInr), 0);
    console.log(`Sum of DB %: ${pctSum.toFixed(4)}% | Stored AUM: ₹${(mvalSum / 1e7).toFixed(2)} Cr | Reported AUM: ₹${fund.aumCrores} Cr`);

    const log = fund.syncLogs[0];
    console.log(`Sync Log: ID ${log.id} | Records: ${log.recordsProcessed} | Status: ${log.status} | Source: ${log.source}`);

    // Print first 3 and last 3 holdings
    console.log('Sample Holdings:');
    fund.holdings.slice(0, 3).forEach(h => {
      console.log(`  Top: ${h.security.isin} | ${h.security.name} | ${h.percentageOfNav}% | ₹${(Number(h.marketValueInInr)/1e7).toFixed(2)} Cr`);
    });
    fund.holdings.slice(-3).forEach(h => {
      console.log(`  Bottom: ${h.security.isin} | ${h.security.name} | ${h.percentageOfNav}% | ₹${(Number(h.marketValueInInr)/1e7).toFixed(2)} Cr`);
    });
  }

  await prisma.$disconnect();
}

verifyAllFive().catch(e => {
  console.error(e);
  process.exit(1);
});
