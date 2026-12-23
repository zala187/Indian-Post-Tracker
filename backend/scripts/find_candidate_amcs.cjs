const { PrismaClient } = require('@prisma/client');
const fs = require('fs');
const path = require('path');

const TEST_DB_URL = 'postgresql://postgres:7043@localhost:5432/mf_tracker_task4_isolated?schema=public';
const prisma = new PrismaClient({ datasources: { db: { url: TEST_DB_URL } } });

async function findCandidateAmcs() {
  const amcs = await prisma.amc.findMany({
    include: {
      _count: {
        select: {
          mutualFunds: true
        }
      }
    },
    orderBy: { id: 'asc' }
  });

  const disclosuresDir = 'backend/data/verified-disclosures';
  const files = fs.readdirSync(disclosuresDir);

  console.log(`Checking ${amcs.length} AMCs against available disclosures in ${disclosuresDir}...`);
  
  for (const amc of amcs) {
    const verifiedCount = await prisma.mutualFund.count({
      where: { amcId: amc.id, portfolioStatus: 'PORTFOLIO_VERIFIED' }
    });
    const unavailableCount = await prisma.mutualFund.count({
      where: { amcId: amc.id, portfolioStatus: 'PORTFOLIO_UNAVAILABLE' }
    });

    // Check matching files
    const matchingFiles = files.filter(f => {
      const lower = f.toLowerCase();
      const codePart = amc.code.replace('-mf', '').toLowerCase();
      const namePart = amc.name.toLowerCase().split(' ')[0];
      return lower.includes(codePart) || lower.includes(namePart) || lower.startsWith(`${amc.id}_`);
    });

    if (matchingFiles.length > 0 && unavailableCount > 0 && ![49, 78, 71, 13].includes(amc.id)) {
      console.log(`\nAMC [${amc.id}] ${amc.name} (${amc.code}):`);
      console.log(`  Total: ${amc._count.mutualFunds}, Verified: ${verifiedCount}, Unavailable: ${unavailableCount}`);
      console.log(`  Matching files (${matchingFiles.length}):`, matchingFiles);
    }
  }

  await prisma.$disconnect();
}

findCandidateAmcs().catch(console.error);
