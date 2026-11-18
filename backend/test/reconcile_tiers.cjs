const fs = require('fs');
const path = require('path');
const { PrismaClient } = require('../node_modules/@prisma/client');
const prisma = new PrismaClient();

async function run() {
  const data = require('./task18_amc_investigation_data.json');
  console.log(`Investigation data has ${data.length} AMCs.`);
  
  // Sum by tier in data
  const tierSumsInData = { 1: 0, 2: 0, 3: 0, 4: 0 };
  const tierCountsInData = { 1: 0, 2: 0, 3: 0, 4: 0 };
  
  data.forEach(d => {
    tierSumsInData[d.priorityTier] += d.totalFunds;
    tierCountsInData[d.priorityTier]++;
  });

  console.log('Tier sums from task18_amc_investigation_data.json:');
  console.log(tierSumsInData);
  console.log('Total in json:', Object.values(tierSumsInData).reduce((a, b) => a + b, 0));

  // Now query database directly for each AMC
  const dbAmcs = await prisma.amc.findMany({
    where: {
      id: { in: data.map(d => d.id) }
    },
    include: {
      mutualFunds: {
        select: { id: true, schemeCode: true, portfolioStatus: true }
      }
    }
  });

  console.log(`\nFound ${dbAmcs.length} AMCs in DB.`);
  const tierSumsInDb = { 1: 0, 2: 0, 3: 0, 4: 0 };
  const tierAmcCounts = { 1: 0, 2: 0, 3: 0, 4: 0 };

  const amcDiffs = [];

  for (const d of data) {
    const dbAmc = dbAmcs.find(a => a.id === d.id);
    const dbCount = dbAmc ? dbAmc.mutualFunds.length : 0;
    tierSumsInDb[d.priorityTier] += dbCount;
    tierAmcCounts[d.priorityTier]++;
    if (dbCount !== d.totalFunds) {
      amcDiffs.push({
        id: d.id,
        code: d.code,
        name: d.name,
        jsonFunds: d.totalFunds,
        dbFunds: dbCount,
        diff: dbCount - d.totalFunds
      });
    }
  }

  console.log('Tier sums directly from DB for the 41 AMCs:');
  console.log(tierSumsInDb);
  console.log('Total in DB for 41 AMCs:', Object.values(tierSumsInDb).reduce((a, b) => a + b, 0));

  if (amcDiffs.length > 0) {
    console.log('AMC differences between JSON and DB:');
    console.table(amcDiffs);
  } else {
    console.log('All 41 AMCs in JSON match DB mutualFunds.length exactly!');
  }

  // Now let's see where the numbers in the report came from:
  // In the report, the text said:
  // Phase 1 (Tier 1): 22 AMCs, 9,691 Schemes
  // Phase 2 (Tier 2): 8 AMCs, 361 Schemes
  // Phase 3 (Tier 3): 7 AMCs, 111 Schemes
  // Phase 4 (Tier 4): 4 AMCs, 63 Schemes
  // Sum = 9691 + 361 + 111 + 63 = 10226!
  // Let's sum the numbers listed in the report's Tier 1 table and text:
  const reportTier1TableSchemes = [
    2511, 1373, 943, 435, 421, 397, 321, 312, 284, 282, 
    277, 249, 220, 199, 178, 151, 145, 144, 130, 122, 114, 108
  ];
  const reportTier1Sum = reportTier1TableSchemes.reduce((a, b) => a + b, 0);
  console.log('\nSum of Tier 1 table items in report:', reportTier1Sum);

  const reportTier2TableSchemes = [80, 76, 48, 45, 39, 36, 25, 12];
  const reportTier2Sum = reportTier2TableSchemes.reduce((a, b) => a + b, 0);
  console.log('Sum of Tier 2 table items in report:', reportTier2Sum);

  const reportTier3TableSchemes = [49, 19, 12, 12, 8, 6, 5];
  const reportTier3Sum = reportTier3TableSchemes.reduce((a, b) => a + b, 0);
  console.log('Sum of Tier 3 table items in report:', reportTier3Sum);

  const reportTier4TableSchemes = [35, 16, 10, 2];
  const reportTier4Sum = reportTier4TableSchemes.reduce((a, b) => a + b, 0);
  console.log('Sum of Tier 4 table items in report:', reportTier4Sum);

  console.log('Total sum of all 41 items in the report table:', reportTier1Sum + reportTier2Sum + reportTier3Sum + reportTier4Sum);

  await prisma.$disconnect();
}

run().catch(async (e) => {
  console.error(e);
  await prisma.$disconnect();
  process.exit(1);
});
