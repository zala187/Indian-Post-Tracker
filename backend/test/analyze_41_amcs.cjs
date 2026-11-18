const fs = require('fs');
const path = require('path');
const { PrismaClient } = require('../node_modules/@prisma/client');
const prisma = new PrismaClient();

async function run() {
  const regPath = path.resolve(__dirname, '../src/scraper/sourceRegistry.js');
  const { AMC_STATUTORY_REGISTRY } = await import('file:///' + regPath.replace(/\\/g, '/'));

  const amcs = await prisma.amc.findMany({
    include: {
      mutualFunds: {
        select: {
          id: true,
          schemeCode: true,
          schemeName: true,
          planType: true,
          optionType: true,
          portfolioStatus: true
        }
      }
    },
    orderBy: { id: 'asc' }
  });

  const verifiedAmcCodes = new Set();
  const unverifiedAmcs = [];

  for (const amc of amcs) {
    const total = amc.mutualFunds.length;
    const verified = amc.mutualFunds.filter(f => f.portfolioStatus === 'PORTFOLIO_VERIFIED').length;
    if (verified > 0) {
      verifiedAmcCodes.add(amc.code);
    } else {
      unverifiedAmcs.push(amc);
    }
  }

  console.log(`Total AMCs in DB: ${amcs.length}`);
  console.log(`Verified AMCs: ${verifiedAmcCodes.size}`);
  console.log(`Unverified AMCs: ${unverifiedAmcs.length}`);

  const disclosuresDir = path.resolve(__dirname, '../data/verified-disclosures');
  const diskFiles = fs.existsSync(disclosuresDir) ? fs.readdirSync(disclosuresDir) : [];

  const analysis = unverifiedAmcs.map((amc, idx) => {
    const reg = AMC_STATUTORY_REGISTRY[amc.code] || {};
    const directGrowth = amc.mutualFunds.filter(f => 
      (f.planType || '').toLowerCase().includes('direct') && 
      (f.optionType || '').toLowerCase().includes('growth')
    ).length;
    const regularGrowth = amc.mutualFunds.filter(f => 
      (f.planType || '').toLowerCase().includes('regular') && 
      (f.optionType || '').toLowerCase().includes('growth')
    ).length;

    // Check disk files
    const matchedFiles = diskFiles.filter(f => {
      const lower = f.toLowerCase();
      const codePart = amc.code.replace(/-mf$/, '');
      return lower.includes(codePart) || lower.includes(amc.code);
    });

    // Classification logic based on statutory registry & official disclosure portal nature
    let classification = 'OFFICIAL_PORTFOLIO_AVAILABLE';
    let rationale = '';
    let priorityTier = 1;
    let dataQualityRisk = 'Low - Standard tabular monthly workbook';

    if (reg.status === 'PENDING_NFO' || reg.format === 'unreleased') {
      classification = 'PORTFOLIO_NOT_PUBLISHED';
      rationale = 'AMC has received SEBI license / registration but has not launched operational public schemes or published monthly portfolio workbooks.';
      priorityTier = 4;
      dataQualityRisk = 'N/A - Zero live portfolio disclosures exist';
    } else if (reg.format === 'pdf') {
      classification = 'MANUAL_REVIEW_REQUIRED';
      rationale = 'AMC publishes portfolio disclosures exclusively or primarily in PDF format, requiring OCR or tabular PDF text extraction.';
      priorityTier = 3;
      dataQualityRisk = 'Medium to High - PDF formatting variations, unstandardized column layouts, and missing ISIN column headers';
    } else if (!reg.disclosureUrl) {
      classification = 'SOURCE_UNAVAILABLE';
      rationale = 'No statutory disclosure portal URL identified or maintained by AMC.';
      priorityTier = 4;
      dataQualityRisk = 'High - Statutory source unavailable';
    } else {
      // Standard spreadsheet
      classification = 'OFFICIAL_PORTFOLIO_AVAILABLE';
      rationale = 'Official monthly portfolio disclosure portal active with downloadable spreadsheet (.xlsx/.xls) format under SEBI Master Circular.';
      if (amc.mutualFunds.length >= 100) {
        priorityTier = 1;
        dataQualityRisk = 'Low to Moderate - Multi-sheet workbook parsing, large row counts, scheme name normalization';
      } else {
        priorityTier = 2;
        dataQualityRisk = 'Low - Standard tabular monthly workbook with moderate scheme counts';
      }
    }

    return {
      index: idx + 1,
      id: amc.id,
      code: amc.code,
      name: amc.name,
      websiteUrl: amc.websiteUrl || reg.portalUrl || 'N/A',
      disclosureUrl: reg.disclosureUrl || 'N/A',
      format: reg.format || 'unknown',
      registryStatus: reg.status || 'UNCONFIGURED',
      totalFunds: amc.mutualFunds.length,
      directGrowthFunds: directGrowth,
      regularGrowthFunds: regularGrowth,
      localFilesOnDisk: matchedFiles,
      classification,
      priorityTier,
      rationale,
      dataQualityRisk
    };
  });

  // Print summary counts by classification
  const classificationCounts = {};
  analysis.forEach(a => {
    classificationCounts[a.classification] = (classificationCounts[a.classification] || 0) + 1;
  });

  console.log('\n--- 41 UNVERIFIED AMCS CLASSIFICATION SUMMARY ---');
  console.log(JSON.stringify(classificationCounts, null, 2));

  console.log('\n--- TIER BREAKDOWN ---');
  const tierCounts = { 'Tier 1': 0, 'Tier 2': 0, 'Tier 3': 0, 'Tier 4': 0 };
  analysis.forEach(a => {
    tierCounts[`Tier ${a.priorityTier}`]++;
  });
  console.log(JSON.stringify(tierCounts, null, 2));

  // Save detailed JSON for report generation
  fs.writeFileSync(
    path.resolve(__dirname, 'task18_amc_investigation_data.json'),
    JSON.stringify(analysis, null, 2)
  );
  console.log('\nSaved detailed analysis to backend/test/task18_amc_investigation_data.json');

  await prisma.$disconnect();
}

run().catch(async (e) => {
  console.error(e);
  await prisma.$disconnect();
  process.exit(1);
});
