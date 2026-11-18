const path = require('path');
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function ingest118691() {
  const { NipponAdapter } = await import('../src/scraper/adapters/NipponAdapter.js');
  const { ingestFundHoldingsSnapshot } = await import('../src/scraper/ingestionService.js');

  const adapter = new NipponAdapter();
  const filePath = adapter.getWorkbookPath();

  console.log('Parsing sheet K5 for fund 118691...');
  const parsed = adapter.parsePortfolio(filePath, {
    sheetName: 'K5',
    defaultPortfolioMonth: '2026-09-30',
    benchmark: 'CRISIL LIQUID DEBT INDEX',
  });

  const totalMarketValue = parsed.holdings.reduce((sum, h) => sum + (h.marketValueInInr || 0), 0);
  const aumCrores = parseFloat((totalMarketValue / 10000000).toFixed(4));
  console.log(`Parsed ${parsed.holdings.length} holdings. Total Market Value: ₹${totalMarketValue} INR (AUM: ₹${aumCrores} Cr)`);

  const fund = await prisma.mutualFund.findUnique({
    where: { schemeCode: '118691' },
    include: { amc: true },
  });

  const result = await ingestFundHoldingsSnapshot({
    schemeCode: '118691',
    amcCode: adapter.amcCode,
    amcName: adapter.amcName,
    schemeName: fund.schemeName,
    category: fund.category,
    portfolioMonth: '2026-09-30',
    holdings: parsed.holdings,
    aumCrores: aumCrores,
    benchmark: 'CRISIL LIQUID DEBT INDEX',
    planType: fund.planType,
    optionType: fund.optionType,
    isin: fund.isin || 'INF204K01F61',
    portfolioStatus: 'PORTFOLIO_VERIFIED',
    sourceUrl: adapter.disclosureUrl,
    fileName: adapter.primaryFileName,
    sheetName: 'K5',
    sourceType: 'OFFICIAL_AMC_DISCLOSURE',
  });

  console.log('Successfully ingested 118691 with AUM:', aumCrores);

  // Verify in DB
  const updatedFund = await prisma.mutualFund.findUnique({
    where: { schemeCode: '118691' },
    include: { holdings: { include: { security: true } } },
  });

  console.log('Updated Fund in DB:');
  console.log('ID:', updatedFund.id);
  console.log('Scheme Code:', updatedFund.schemeCode);
  console.log('Name:', updatedFund.schemeName);
  console.log('AUM Crores:', updatedFund.aumCrores);
  console.log('Benchmark:', updatedFund.benchmark);
  console.log('Portfolio Status:', updatedFund.portfolioStatus);
  console.log('Holdings Count:', updatedFund.holdings.length);

  await prisma.$disconnect();
}

ingest118691().catch(console.error);
