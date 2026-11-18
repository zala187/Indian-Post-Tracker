const { PrismaClient } = require('../backend/node_modules/@prisma/client');
const fs = require('fs');
const path = require('path');
const prisma = new PrismaClient();

async function inspectSbi() {
  const codes = ['119598', '119585', '103504', '103616', '119721', '119720', '101530', '103024', '119727', '119834', '102765', '102756'];
  const dbFunds = await prisma.mutualFund.findMany({
    where: { schemeCode: { in: codes } },
    select: {
      id: true,
      schemeCode: true,
      schemeName: true,
      planType: true,
      optionType: true,
      fundManager: true,
      exitLoad: true,
      benchmark: true,
      aumCrores: true,
      portfolioStatus: true
    },
    orderBy: { schemeCode: 'asc' }
  });

  console.log('--- SBI Funds in DB ---');
  console.table(dbFunds);

  // Check files on disk mentioning sbi
  const discFiles = fs.readdirSync('backend/data/verified-disclosures');
  console.log('\nDisclosures containing sbi:');
  console.log(discFiles.filter(f => /sbi/i.test(f)));

  // Check dry run updates for SBI
  const dryRun = JSON.parse(fs.readFileSync('backend/data/backups/task25_dry_run_results.json', 'utf8'));
  const sbiDry = dryRun.updates.filter(u => u.amc === 'sbi-mf');
  console.log('\nDry run updates for SBI:');
  console.table(sbiDry);
}

inspectSbi().catch(console.error).finally(() => prisma.$disconnect());
