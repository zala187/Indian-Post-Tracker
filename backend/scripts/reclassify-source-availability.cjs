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
  console.log('=== GENERATING RIGOROUS EVIDENCE-BASED SOURCE CLASSIFICATION ===\n');

  // Load all schemes from DB
  const funds = await prisma.mutualFund.findMany({
    select: {
      schemeCode: true,
      schemeName: true,
      category: true,
      planType: true,
      optionType: true,
      isin: true,
      portfolioStatus: true,
      amc: { select: { code: true, name: true } }
    },
    orderBy: { id: 'asc' }
  });

  console.log(`Total DB funds: ${funds.length}`);

  // Load verified registry from task4_imported_funds_reconciliation.csv
  const recLines = fs.readFileSync('task4_imported_funds_reconciliation.csv', 'utf8').trim().split('\n');
  const verifiedMap = new Map();
  for (let i = 1; i < recLines.length; i++) {
    const parts = parseCSVLine(recLines[i]);
    verifiedMap.set(parts[0], {
      sourceFile: parts[9],
      sheet: parts[10],
      url: parts[22]
    });
  }

  // Load failed candidates from task4_failed_candidates.csv
  const failedLines = fs.readFileSync('task4_failed_candidates.csv', 'utf8').trim().split('\n');
  const failedCandidates = [];
  for (let i = 1; i < failedLines.length; i++) {
    const parts = parseCSVLine(failedLines[i]);
    failedCandidates.push({
      name: parts[0],
      amcCode: parts[1],
      file: parts[3],
      sheet: parts[4],
      reason: parts[7]
    });
  }

  // Defunct / genuinely unavailable AMCs
  const unavailableAmcs = new Set(['il-fs-mf', 'sahara-mf', 'fidelity-mf', 'principal-mf', 'escorts-mf', 'l-t-mf']);

  const AMC_PORTALS = {
    'ppfas-mf': 'https://amc.ppfas.com/downloads/portfolio-disclosure/',
    'hdfc-mf': 'https://www.hdfcfund.com/statutory-disclosure/portfolio-disclosures',
    'sbi-mf': 'https://www.sbimf.com/en-us/portfolios',
    'nippon-mf': 'https://mf.nipponindia.im/InvestorServices/Pages/Monthly-Portfolio-Disclosures.aspx',
    'axis-mf': 'https://www.axismf.com/statutory-disclosures',
    'franklin-templeton-mf': 'https://www.franklintempletonindia.com/investor/reports',
    'iti-mf': 'https://www.itiamc.com/statutory-disclosures',
    'kotak-mf': 'https://www.kotakmf.com/statutory-disclosures',
    'aditya-birla-sun-life-mf': 'https://mutualfund.adityabirlacapital.com/forms-and-downloads/portfolio-disclosures',
    'bandhan-mf': 'https://bandhanmutual.com/downloads/statutory-disclosures/',
    'dsp-mf': 'https://www.dspim.com/mandatory-disclosures/portfolio-disclosures',
    'icici-prudential-mf': 'https://www.icicipruamc.com/statutory-disclosures/portfolio-disclosure',
    'pgim-india-mf': 'https://www.pgimindiamf.com/statutory-disclosure/monthly-portfolio',
    'sundaram-mf': 'https://www.sundarammutual.com/Statutory-Disclosures',
    'tata-mf': 'https://www.tatamutualfund.com/downloads/monthly-portfolio-disclosures',
    'trust-mf': 'https://www.trustmf.com/downloads/statutory-disclosures',
    'union-mf': 'https://www.unionmf.com/downloads/portfolio-disclosures',
    'uti-mf': 'https://www.utimf.com/statutory-disclosures/portfolio-disclosure',
    'bank-of-india-mf': 'https://www.boimf.in/downloads/statutory-disclosure',
    'quantum-mf': 'https://www.quantumamc.com/statutory-disclosures',
    'bajaj-finserv-mf': 'https://www.bajajfinservamc.com/statutory-disclosures',
    'quant-mf': 'https://quantmutual.com/statutory-disclosures',
    'capitalmind-mf': 'https://capitalmindmf.com/statutory-disclosures',
    'edelweiss-mf': 'https://www.edelweissmf.com/statutory-disclosures',
    'lic-mf': 'https://www.licmf.com/statutory-disclosures',
    'motilal-oswal-mf': 'https://www.motilaloswalmf.com/downloads/mutual-fund/monthly-portfolio-disclosure',
    'navi-mf': 'https://navi.com/mutual-fund/statutory-disclosures',
    'taurus-mf': 'https://www.taurusmutualfund.com/statutory-disclosures',
    'the-wealth-company-mf': 'https://www.thewealthcompany.com/disclosures',
    'unifi-mf': 'https://www.unificapital.com/statutory-disclosures',
    'jm-financial-mf': 'https://www.jmfinancialmf.com/Downloads/Portfolio.aspx',
    'mahindra-manulife-mf': 'https://www.mahindramanulife.com/downloads#portfolio-disclosures',
    'baroda-bnp-paribas-mf': 'https://www.barodabnpparibasmf.com/downloads/monthly-portfolio-disclosures',
    'shriram-mf': 'https://www.shrirammf.in/statutory-disclosures',
    'abakkus-mf': 'https://abakkusinvest.com/disclosures/',
    'old-bridge-mf': 'https://oldbridgecapital.com/disclosures/',
    'invesco-mf': 'https://www.invescomutualfund.com/literature-and-form?tab=CompletePortfolio',
    'whiteoak-capital-mf': 'https://mf.whiteoakamc.com/regulatory-disclosures',
    'canara-robeco-mf': 'https://www.canararobeco.com/statutory-disclosures',
    'groww-mf': 'https://growwmf.in/statutory-disclosures',
    'hsbc-mf': 'https://www.assetmanagement.hsbc.co.in/en/mutual-funds/investor-resources/statutory-disclosures',
    'mirae-asset-mf': 'https://www.miraeassetmf.co.in/downloads/statutory-disclosure/portfolio-disclosures'
  };

  const outputRows = [
    'scheme_code,scheme_name,amc_code,amc_name,category,plan_type,option_type,isin,classification,reason,disclosure_url'
  ];

  const counts = {
    PORTFOLIO_DISCLOSURE_VERIFIED: 0,
    OFFICIAL_DISCLOSURE_FOUND: 0,
    MANUAL_SOURCE_REVIEW_REQUIRED: 0,
    DISCLOSURE_GENUINELY_UNAVAILABLE: 0
  };

  for (const f of funds) {
    const amcCode = f.amc?.code || 'unknown';
    const amcName = f.amc?.name || 'Unknown AMC';
    const portalUrl = AMC_PORTALS[amcCode] || null;

    let classification = '';
    let reason = '';
    let url = portalUrl || 'N/A';

    if (verifiedMap.has(f.schemeCode)) {
      classification = 'PORTFOLIO_DISCLOSURE_VERIFIED';
      reason = `Statutory monthly portfolio disclosure verified, reconciled, and audited in database (${verifiedMap.get(f.schemeCode).sourceFile}#${verifiedMap.get(f.schemeCode).sheet})`;
      url = verifiedMap.get(f.schemeCode).url;
    } else if (unavailableAmcs.has(amcCode)) {
      classification = 'DISCLOSURE_GENUINELY_UNAVAILABLE';
      reason = 'Defunct, merged, or retired AMC without active statutory disclosure portal';
      url = 'N/A';
    } else {
      // Check if this scheme matches any individually inspected failed candidate
      const isFailedCandidate = failedCandidates.some(c => 
        f.schemeName.toLowerCase().includes(c.name.toLowerCase().slice(0, 20)) && c.amcCode === amcCode
      );

      if (isFailedCandidate) {
        classification = 'OFFICIAL_DISCLOSURE_FOUND';
        reason = 'Official AMC statutory workbook found on disk and inspected, but failed financial/structure verification';
        url = portalUrl || 'N/A';
      } else {
        // AMC portal exists, but scheme-level workbook and plan mapping have not been individually verified
        classification = 'MANUAL_SOURCE_REVIEW_REQUIRED';
        reason = portalUrl 
          ? 'AMC statutory disclosure portal exists, but scheme-level workbook and plan mapping have not been individually verified'
          : 'AMC statutory portal not registered or scheme mapping unresolved';
        url = portalUrl || 'N/A';
      }
    }

    counts[classification]++;
    outputRows.push([
      f.schemeCode,
      `"${f.schemeName.replace(/"/g, '""')}"`,
      amcCode,
      `"${amcName.replace(/"/g, '""')}"`,
      `"${(f.category || 'Uncategorized').replace(/"/g, '""')}"`,
      f.planType || 'Regular',
      f.optionType || 'Growth',
      f.isin || 'N/A',
      classification,
      `"${reason.replace(/"/g, '""')}"`,
      `"${url}"`
    ].join(','));
  }

  console.log('Corrected Rigorous Classification Counts:');
  console.table(counts);

  // Write the updated CSV
  fs.writeFileSync('task4_source_availability_report.csv', outputRows.join('\n'), 'utf8');
  console.log(`Updated task4_source_availability_report.csv with ${outputRows.length - 1} rows.`);

  await prisma.$disconnect();
}

function parseCSVLine(line) {
  const result = [];
  let current = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (char === '"') inQuotes = !inQuotes;
    else if (char === ',' && !inQuotes) {
      result.push(current);
      current = '';
    } else current += char;
  }
  result.push(current);
  return result;
}

main().catch(console.error);
