const path = require('path');
const dotenv = require('dotenv');
dotenv.config({ path: path.resolve(__dirname, '../.env') });
const { createReadOnlyAuditClient } = require('../src/utils/testDatabaseGuard.cjs');

const auditClient = createReadOnlyAuditClient('PROD_READONLY_DATABASE_URL');
const prisma = auditClient.prisma;

async function run() {
  const regPath = path.resolve(__dirname, '../src/scraper/sourceRegistry.js');
  const { AMC_STATUTORY_REGISTRY } = await import('file:///' + regPath.replace(/\\/g, '/'));

  const amcs = await prisma.amc.findMany({
    include: {
      mutualFunds: {
        select: { id: true, portfolioStatus: true }
      }
    },
    orderBy: { id: 'asc' }
  });

  console.log(`Auditing all ${amcs.length} AMCs against sourceRegistry:`);
  
  const results = [];
  let matchCount = 0;

  for (const amc of amcs) {
    const reg = AMC_STATUTORY_REGISTRY[amc.code];
    if (!reg) {
      results.push({
        id: amc.id,
        code: amc.code,
        status: 'MISSING_IN_REGISTRY'
      });
      continue;
    }

    const verifiedFunds = amc.mutualFunds.filter(f => f.portfolioStatus === 'PORTFOLIO_VERIFIED').length;
    const isVerified = verifiedFunds > 0;

    let expectedClass = 'OFFICIAL_PORTFOLIO_AVAILABLE';
    if (isVerified) {
      expectedClass = 'OFFICIAL_PORTFOLIO_AVAILABLE';
    } else if (reg.status === 'PENDING_NFO' || reg.format === 'unreleased') {
      expectedClass = 'PORTFOLIO_NOT_PUBLISHED';
    } else if (reg.format === 'pdf') {
      expectedClass = 'MANUAL_REVIEW_REQUIRED';
    } else {
      expectedClass = 'OFFICIAL_PORTFOLIO_AVAILABLE';
    }

    matchCount++;
    results.push({
      id: amc.id,
      code: amc.code,
      name: amc.name,
      regName: reg.name,
      format: reg.format,
      regStatus: reg.status,
      verifiedFunds,
      totalFunds: amc.mutualFunds.length,
      classification: expectedClass
    });
  }

  console.log(`Matched ${matchCount} of ${amcs.length} AMCs in sourceRegistry.`);
  
  // Count by classification
  const classCounts = {};
  results.forEach(r => {
    classCounts[r.classification] = (classCounts[r.classification] || 0) + 1;
  });
  console.log('Classification counts across all 56 AMCs:');
  console.log(classCounts);

  // Scheme counts by classification
  const schemeCountsByClass = {};
  results.forEach(r => {
    schemeCountsByClass[r.classification] = (schemeCountsByClass[r.classification] || 0) + r.totalFunds;
  });
  console.log('Scheme counts by classification across all 56 AMCs:');
  console.log(schemeCountsByClass);

  await prisma.$disconnect();
}
run().catch(console.error);
