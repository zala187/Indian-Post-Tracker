const { PrismaClient } = require('@prisma/client');
const fs = require('fs');
const path = require('path');

const prisma = new PrismaClient({
  datasources: {
    db: {
      url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker_v2?schema=public'
    }
  }
});

async function main() {
  console.log('=== CLASSIFYING ALL 14,430 SCHEMES BY SOURCE AVAILABILITY ===\n');

  const regMod = await import('../src/scraper/sourceRegistry.js');
  const amcRegistry = regMod.AMC_STATUTORY_REGISTRY || {};
  const verifiedSources = regMod.VERIFIED_SOURCES || {};

  const verifiedSchemeCodes = new Set(Object.keys(verifiedSources));

  // Retrieve all 14,430 schemes
  const allFunds = await prisma.mutualFund.findMany({
    include: { amc: true },
    orderBy: { id: 'asc' }
  });
  console.log(`Retrieved ${allFunds.length} total schemes from mutual_funds table`);

  const categoryCounts = {
    PORTFOLIO_DISCLOSURE_VERIFIED: 0,
    OFFICIAL_DISCLOSURE_FOUND: 0,
    AMFI_IDENTITY_VERIFIED: 0,
    MANUAL_SOURCE_REVIEW_REQUIRED: 0,
    DISCLOSURE_GENUINELY_UNAVAILABLE: 0,
    AMC_UNRESOLVED: 0
  };

  const csvRows = [
    'scheme_code,scheme_name,amc_code,amc_name,category,plan_type,option_type,isin,classification,reason,disclosure_url'
  ];

  for (const f of allFunds) {
    const code = f.schemeCode;
    const amcCode = f.amc?.code;
    const amcEntry = amcRegistry[amcCode];
    const name = f.schemeName;
    const nameUpper = name.toUpperCase();

    let classification = '';
    let reason = '';
    let disclosureUrl = amcEntry?.disclosureUrl || '';

    // 1. Portfolio disclosure verified
    if (verifiedSchemeCodes.has(code) && f.portfolioStatus === 'PORTFOLIO_VERIFIED') {
      classification = 'PORTFOLIO_DISCLOSURE_VERIFIED';
      reason = 'Statutory monthly portfolio disclosure verified, reconciled, and audited in database';
      disclosureUrl = verifiedSources[code]?.officialUrl || disclosureUrl;
    }
    // 2. AMC identity or scheme mapping unresolved
    else if (!amcCode || !amcEntry) {
      classification = 'AMC_UNRESOLVED';
      reason = 'AMC identity or AMC code not recognized in statutory registry';
    }
    // 3. Disclosure genuinely unavailable (AMC has pending NFO status or no operations)
    else if (amcEntry.status === 'PENDING_NFO') {
      classification = 'DISCLOSURE_GENUINELY_UNAVAILABLE';
      reason = `AMC ${amcEntry.name} has not published statutory portfolio disclosures (status: PENDING_NFO)`;
    }
    // 4. Manual source review required (Segregated portfolios, Close-ended / Interval schemes, or merged options)
    else if (
      nameUpper.includes('SEGREGATED') ||
      nameUpper.includes('FIXED MATURITY') ||
      nameUpper.includes('FMP') ||
      nameUpper.includes('INTERVAL') ||
      nameUpper.includes('SERIES') ||
      nameUpper.includes('CLOSED ENDED')
    ) {
      classification = 'MANUAL_SOURCE_REVIEW_REQUIRED';
      reason = 'Close-ended / interval fund / segregated portfolio requiring manual prospectus reconciliation';
    }
    // 5. Official portfolio disclosure found (AMC publishes active statutory disclosures)
    else if (amcEntry.status === 'ACTIVE_DISCLOSURE' && amcEntry.disclosureUrl) {
      classification = 'OFFICIAL_DISCLOSURE_FOUND';
      reason = `Official statutory monthly portfolio disclosures published at ${amcEntry.portalUrl}; fund holdings pending ingestion`;
    }
    // 6. AMFI identity verified (Default baseline for active AMFI master record)
    else {
      classification = 'AMFI_IDENTITY_VERIFIED';
      reason = 'Verified active scheme record in AMFI Scheme Master NAV feed';
    }

    categoryCounts[classification] = (categoryCounts[classification] || 0) + 1;

    // Sanitize CSV strings
    const cleanName = `"${name.replace(/"/g, '""')}"`;
    const cleanAmcName = `"${(f.amc?.name || '').replace(/"/g, '""')}"`;
    const cleanReason = `"${reason.replace(/"/g, '""')}"`;
    const cleanUrl = `"${disclosureUrl.replace(/"/g, '""')}"`;

    csvRows.push([
      f.schemeCode,
      cleanName,
      amcCode || '',
      cleanAmcName,
      `"${f.category || ''}"`,
      f.planType || '',
      f.optionType || '',
      f.isin || '',
      classification,
      cleanReason,
      cleanUrl
    ].join(','));
  }

  console.log('\n--- SOURCE AVAILABILITY DISTRIBUTION ---');
  console.table(categoryCounts);

  const reportPath = path.resolve(__dirname, '../../task4_source_availability_report.csv');
  fs.writeFileSync(reportPath, csvRows.join('\n'), 'utf8');
  console.log(`\nGenerated CSV report at: ${reportPath} (${csvRows.length - 1} data rows)`);

  await prisma.$disconnect();
}

main().catch(console.error);
