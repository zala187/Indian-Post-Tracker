const { PrismaClient } = require('@prisma/client');
const fs = require('fs');

const prisma = new PrismaClient({
  datasources: {
    db: {
      url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker_v2?schema=public'
    }
  }
});

async function main() {
  console.log('=== AUDITING SCHEME-LEVEL EVIDENCE VS AMC PORTAL EXISTENCE ===\n');

  // Load all 14430 schemes
  const allFunds = await prisma.mutualFund.findMany({
    select: {
      id: true,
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

  console.log(`Total master schemes: ${allFunds.length}`);

  // 1. Schemes verified in DB (57)
  const verifiedCodes = new Set(
    allFunds.filter(f => f.portfolioStatus === 'PORTFOLIO_VERIFIED').map(f => f.schemeCode)
  );
  console.log(`Verified schemes (PORTFOLIO_DISCLOSURE_VERIFIED): ${verifiedCodes.size}`);

  // 2. Candidate schemes inspected or mapped to specific statutory worksheets/files on disk
  // Let's check candidate schemes inspected in Task 4:
  // - The 10 failed candidates from task4_failed_candidates.csv
  // - Schemes belonging to the specific statutory workbooks that have identifiable scheme-level portfolio disclosures
  // Let's see: In our source registry or candidate finder, what schemes had scheme-specific evidence?
  
  // Let's group all schemes by AMC code to see where the 9,434 came from
  const AMC_PORTAL_REGISTRY = {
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

  const amcCounts = {};
  for (const f of allFunds) {
    const amcCode = f.amc?.code || 'unknown';
    amcCounts[amcCode] = (amcCounts[amcCode] || 0) + 1;
  }

  let totalUnderPortalRegistry = 0;
  for (const [code, count] of Object.entries(amcCounts)) {
    if (AMC_PORTAL_REGISTRY[code]) {
      totalUnderPortalRegistry += count;
    }
  }
  console.log(`Total schemes under AMCs with known portal URLs: ${totalUnderPortalRegistry}`);
  console.log(`Minus 57 verified: ${totalUnderPortalRegistry - 57}`);

  await prisma.$disconnect();
}

main().catch(console.error);
