const path = require('path');
const fs = require('fs');
const backendDir = 'C:\\Users\\zalam\\OneDrive\\Documents\\Anti\\Indian-Post-Tracker\\backend';
require(path.join(backendDir, 'node_modules/dotenv')).config({ path: path.join(backendDir, '.env') });
const { PrismaClient } = require(path.join(backendDir, 'node_modules/@prisma/client'));
const prisma = new PrismaClient();

async function main() {
  const funds = await prisma.mutualFund.findMany({
    where: { benchmark: { not: null } },
    select: {
      id: true,
      schemeCode: true,
      schemeName: true,
      category: true,
      planType: true,
      optionType: true,
      benchmark: true,
      amc: { select: { code: true, name: true } }
    },
    orderBy: [{ amc: { code: 'asc' } }, { schemeCode: 'asc' }]
  });

  console.log(`Auditing ${funds.length} benchmarked funds...`);

  // Check available local files
  const verifiedFiles = fs.readdirSync(path.resolve('backend/data/verified-disclosures'));
  const closureFiles = fs.readdirSync(path.resolve('backend/data/evidence-closure-task25g'));
  console.log('Verified disclosure files:', verifiedFiles);
  console.log('Evidence closure files:', closureFiles);

  // Group by AMC
  const amcStats = {};
  for (const f of funds) {
    const amc = f.amc ? f.amc.code : 'UNKNOWN';
    if (!amcStats[amc]) {
      amcStats[amc] = { total: 0, sampleSchemes: [] };
    }
    amcStats[amc].total++;
    if (amcStats[amc].sampleSchemes.length < 3) {
      amcStats[amc].sampleSchemes.push({ code: f.schemeCode, name: f.schemeName, bm: f.benchmark });
    }
  }

  console.log('\n--- AMC SUMMARY ---');
  for (const [amc, st] of Object.entries(amcStats)) {
    console.log(`${amc}: ${st.total} funds`);
  }

  await prisma.$disconnect();
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
