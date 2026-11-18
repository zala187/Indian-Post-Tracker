const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient({
  datasources: {
    db: {
      url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker_v2?schema=public'
    }
  }
});

async function main() {
  console.log('=== VERIFYING THAT NONE OF THE 10 FAILED CANDIDATES WAS IMPORTED ===\n');

  const failedCandidates = [
    { name: 'Groww Nifty Total Market Index Fund', pattern: '%Total Market%' },
    { name: 'Nippon India Japan Equity Fund', pattern: '%Japan Equity%' },
    { name: 'Baroda BNP Paribas Large & Mid Cap Fund', pattern: '%Baroda%Large & Mid%' },
    { name: 'Monarch Overnight Fund', pattern: '%Monarch Overnight%' },
    { name: 'Tata Silver ETF Fund of Fund', pattern: '%Silver ETF%' },
    { name: 'SBI ESG Exclusionary Strategy Fund', pattern: '%ESG Exclusionary%' },
    { name: 'Nippon India Fixed Maturity Plan - XLIV - Series 1', pattern: '%Fixed Maturity Plan - XLIV%' },
    { name: 'Nippon India Quarterly Interval Fund - Series 2', pattern: '%Quarterly Interval%Series 2%' },
    { name: 'Groww Nifty EV & New Age Auto ETF FOF', pattern: '%EV & New Age%' },
    { name: 'Tata Arbitrage Fund', pattern: '%Tata Arbitrage%' }
  ];

  for (const c of failedCandidates) {
    const funds = await prisma.mutualFund.findMany({
      where: {
        schemeName: { contains: c.name.split(' ')[0], mode: 'insensitive' },
        AND: {
          schemeName: { contains: c.name.split(' ').slice(1, 3).join(' '), mode: 'insensitive' }
        }
      },
      include: { holdings: true }
    });

    const verified = funds.filter(f => f.portfolioStatus === 'PORTFOLIO_VERIFIED' || f.holdings.length > 0);
    console.log(`Candidate: "${c.name}"`);
    console.log(`  Matching DB schemes found: ${funds.length}`);
    console.log(`  Verified or with holdings: ${verified.length}`);
    if (verified.length > 0) {
      verified.forEach(v => console.log(`    ALERT: [${v.schemeCode}] ${v.schemeName} has status ${v.portfolioStatus} and ${v.holdings.length} holdings`));
    } else {
      console.log(`  PASSED: 0 records imported. Successfully excluded.`);
    }
  }

  console.log('\n--- Specific Check on Baroda Large & Mid Cap ---');
  const barodaLargeMid = await prisma.mutualFund.findMany({
    where: {
      schemeName: { contains: 'Large & Mid', mode: 'insensitive' },
      amc: { code: 'baroda-bnp-paribas-mf' }
    },
    include: { holdings: true }
  });
  console.log(`Baroda Large & Mid Cap schemes found: ${barodaLargeMid.length}`);
  barodaLargeMid.forEach(f => {
    console.log(`  [${f.schemeCode}] ${f.schemeName} | Status: ${f.portfolioStatus} | Holdings: ${f.holdings.length}`);
  });

  await prisma.$disconnect();
}

main().catch(console.error);
