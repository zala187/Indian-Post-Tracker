const { getFundById } = require('../backend/src/services/fundService.js');
const { PrismaClient } = require('../backend/node_modules/@prisma/client');
const prisma = new PrismaClient();

async function verifyAum() {
  console.log('======================================================================');
  console.log('             VERIFY TASK 23 / 23B AUM SEMANTICS                       ');
  console.log('======================================================================\n');

  const testCodes = ['148474', '148471', '148472', '148475'];
  for (const code of testCodes) {
    const fund = await prisma.mutualFund.findUnique({ where: { schemeCode: code } });
    if (!fund) {
      console.log(`Scheme ${code}: NOT FOUND`);
      continue;
    }
    const result = await getFundById(fund.id);
    const f = result.fund;
    console.log(`Scheme ${code} (${fund.planType} - ${fund.optionType}):`);
    console.log(`  Raw DB aumCrores:               ${fund.aumCrores}`);
    console.log(`  API familyAumCrores:            ${f.familyAumCrores}`);
    console.log(`  API planAumCrores:              ${f.planAumCrores}`);
    console.log(`  API isOptionAumDisclosed:       ${f.isOptionAumDisclosed}`);
    console.log(`  API portfolioMarketValueCrores: ${f.portfolioMarketValueCrores}`);
    console.log(`  API totalHoldingsCount:         ${f.totalHoldingsCount}\n`);
  }
}

verifyAum().catch(console.error).finally(() => prisma.$disconnect());

async function checkNewAmc() {
  console.log('--- NEW AMC FUNDS CHECK ---');
  // Find a Quantum scheme
  const qFund = await prisma.mutualFund.findFirst({
    where: { amc: { code: 'quantum-mf' }, portfolioStatus: 'PORTFOLIO_VERIFIED' }
  });
  if (qFund) {
    const res = await getFundById(qFund.id);
    console.log('Quantum fund:', qFund.schemeName, `(Code: ${qFund.schemeCode})`);
    console.log('  familyAumCrores:           ', res.fund.familyAumCrores);
    console.log('  planAumCrores:             ', res.fund.planAumCrores);
    console.log('  isOptionAumDisclosed:      ', res.fund.isOptionAumDisclosed);
    console.log('  portfolioMarketValueCrores:', res.fund.portfolioMarketValueCrores);
    console.log('  totalHoldingsCount:        ', res.fund.totalHoldingsCount);
  }
  // Find a DSP scheme
  const dspFund = await prisma.mutualFund.findFirst({
    where: { amc: { code: 'dsp-mf' }, portfolioStatus: 'PORTFOLIO_VERIFIED' }
  });
  if (dspFund) {
    const res = await getFundById(dspFund.id);
    console.log('\nDSP fund:', dspFund.schemeName, `(Code: ${dspFund.schemeCode})`);
    console.log('  familyAumCrores:           ', res.fund.familyAumCrores);
    console.log('  planAumCrores:             ', res.fund.planAumCrores);
    console.log('  isOptionAumDisclosed:      ', res.fund.isOptionAumDisclosed);
    console.log('  portfolioMarketValueCrores:', res.fund.portfolioMarketValueCrores);
    console.log('  totalHoldingsCount:        ', res.fund.totalHoldingsCount);
  }
}

checkNewAmc().catch(console.error);
