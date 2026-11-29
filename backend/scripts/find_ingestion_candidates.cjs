const { PrismaClient } = require('@prisma/client');
const xlsx = require('xlsx');
const path = require('path');
const fs = require('fs');

const prisma = new PrismaClient({
  datasources: { db: { url: 'postgresql://postgres:7043@localhost:5432/mf_tracker_task4_isolated?schema=public' } }
});

const dir = path.join(__dirname, '../data/verified-disclosures');

async function main() {
  const unavail = await prisma.mutualFund.findMany({
    where: { portfolioStatus: 'PORTFOLIO_UNAVAILABLE' },
    select: {
      id: true,
      schemeCode: true,
      schemeName: true,
      isin: true,
      amc: { select: { id: true, code: true, name: true } }
    }
  });

  console.log(`Total unverified schemes in test DB: ${unavail.length}`);

  // Group by AMC
  const byAmc = {};
  for (const u of unavail) {
    if (!byAmc[u.amc.code]) {
      byAmc[u.amc.code] = { amcId: u.amc.id, amcName: u.amc.name, schemes: [] };
    }
    byAmc[u.amc.code].schemes.push(u);
  }

  console.log('\n=== UNVERIFIED SCHEMES FOR AMCS WITH WORKBOOKS ===');
  const targetAmcs = ['zerodha-case-mf', 'motilal-oswal-mf', 'capitalmind-mf', 'groww-mf', 'dsp-mf', 'tata-mf', 'nippon-mf', 'sbi-mf', 'ppfas-mf', 'helios-mf', 'baroda-bnp-paribas-mf'];

  for (const code of targetAmcs) {
    if (byAmc[code]) {
      console.log(`\nAMC: ${code} (ID: ${byAmc[code].amcId}) — ${byAmc[code].schemes.length} unverified schemes`);
      for (const s of byAmc[code].schemes.slice(0, 10)) {
        console.log(`  - [${s.schemeCode}] ${s.schemeName} (ISIN: ${s.isin})`);
      }
      if (byAmc[code].schemes.length > 10) {
        console.log(`  ... and ${byAmc[code].schemes.length - 10} more`);
      }
    }
  }

  await prisma.$disconnect();
}

main().catch(console.error);
