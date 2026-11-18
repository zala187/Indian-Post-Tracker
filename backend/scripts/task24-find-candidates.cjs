const path = require('path');
const xlsx = require('xlsx');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient({
  datasources: {
    db: { url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker_v2?schema=public' }
  }
});

const dir = path.resolve(__dirname, '../data/verified-disclosures');

async function findCandidates() {
  console.log('Searching for candidate schemes across official workbooks...\n');

  // Candidate 1: Motilal Oswal Nasdaq 100 Fund of Fund
  const motilalFunds = await prisma.mutualFund.findMany({
    where: {
      schemeName: { contains: 'Motilal Oswal Nasdaq 100' },
      category: { contains: 'FoF' },
      portfolioStatus: 'PORTFOLIO_UNAVAILABLE'
    },
    include: { amc: true }
  });
  console.log('Motilal FoF Candidates in DB:', motilalFunds.map(f => ({ id: f.id, code: f.schemeCode, name: f.schemeName, plan: f.planType, opt: f.optionType })));

  // Candidate 2: Tata Digital India Fund or Tata Small Cap
  const tataFunds = await prisma.mutualFund.findMany({
    where: {
      amc: { code: 'tata-mf' },
      schemeName: { contains: 'Digital India' },
      portfolioStatus: 'PORTFOLIO_UNAVAILABLE'
    },
    include: { amc: true }
  });
  console.log('Tata Digital Candidates in DB:', tataFunds.map(f => ({ id: f.id, code: f.schemeCode, name: f.schemeName, plan: f.planType, opt: f.optionType })));

  // Candidate 3: SBI Bluechip Fund or SBI Small Cap
  const sbiFunds = await prisma.mutualFund.findMany({
    where: {
      amc: { code: 'sbi-mf' },
      schemeName: { contains: 'SBI Bluechip' },
      portfolioStatus: 'PORTFOLIO_UNAVAILABLE'
    },
    include: { amc: true }
  });
  console.log('SBI Bluechip Candidates in DB:', sbiFunds.map(f => ({ id: f.id, code: f.schemeCode, name: f.schemeName, plan: f.planType, opt: f.optionType })));

  // Candidate 4: Groww Nifty 50 or Groww Banking
  const growwFunds = await prisma.mutualFund.findMany({
    where: {
      amc: { code: 'groww-mf' },
      schemeName: { contains: 'Groww Nifty 50' },
      portfolioStatus: 'PORTFOLIO_UNAVAILABLE'
    },
    include: { amc: true }
  });
  console.log('Groww Nifty Candidates in DB:', growwFunds.map(f => ({ id: f.id, code: f.schemeCode, name: f.schemeName, plan: f.planType, opt: f.optionType })));

  // Candidate 5: Nippon India Arbitrage or Nippon India Equity Savings
  const nipponFunds = await prisma.mutualFund.findMany({
    where: {
      amc: { code: 'nippon-india-mf' },
      schemeName: { contains: 'Arbitrage' },
      portfolioStatus: 'PORTFOLIO_UNAVAILABLE'
    },
    include: { amc: true }
  });
  console.log('Nippon Arbitrage Candidates in DB:', nipponFunds.map(f => ({ id: f.id, code: f.schemeCode, name: f.schemeName, plan: f.planType, opt: f.optionType })));

  await prisma.$disconnect();
}

findCandidates().catch(async (e) => {
  console.error(e);
  await prisma.$disconnect();
  process.exit(1);
});
