const fs = require('fs');
const path = require('path');
const { PrismaClient } = require('../node_modules/@prisma/client');

const prisma = new PrismaClient({
  datasources: {
    db: {
      url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker_v2?schema=public'
    }
  }
});

async function runAudit() {
  console.log('================================================================================');
  console.log('TASK 20: COMPREHENSIVE FINAL PROJECT FORENSIC AUDIT');
  console.log('================================================================================\n');

  // 1. Overall counts
  const totalSchemes = await prisma.mutualFund.count();
  const verifiedSchemes = await prisma.mutualFund.count({ where: { portfolioStatus: 'PORTFOLIO_VERIFIED' } });
  const unavailableSchemes = await prisma.mutualFund.count({ where: { portfolioStatus: 'PORTFOLIO_UNAVAILABLE' } });
  const totalHoldings = await prisma.fundHolding.count();
  const totalSecurities = await prisma.security.count();
  const totalSyncLogs = await prisma.batchSyncLog.count();
  const totalAmcs = await prisma.amc.count();

  console.log('1. Database Aggregate Totals:');
  console.log(`   Total Schemes: ${totalSchemes}`);
  console.log(`   Portfolio Verified: ${verifiedSchemes}`);
  console.log(`   Portfolio Unavailable: ${unavailableSchemes}`);
  console.log(`   Total Holdings: ${totalHoldings}`);
  console.log(`   Unique Securities: ${totalSecurities}`);
  console.log(`   Batch Sync Logs: ${totalSyncLogs}`);
  console.log(`   AMCs Registered: ${totalAmcs}`);

  // 2. Duplicate Checks
  console.log('\n2. Deduplication Audits:');
  const duplicateSchemes = await prisma.$queryRaw`
    SELECT scheme_code, COUNT(*) as count 
    FROM mutual_funds 
    GROUP BY scheme_code 
    HAVING COUNT(*) > 1;
  `;
  console.log(`   Duplicate AMFI Scheme Codes: ${duplicateSchemes.length}`);

  const duplicateSecurities = await prisma.$queryRaw`
    SELECT isin, COUNT(*) as count 
    FROM securities 
    GROUP BY isin 
    HAVING COUNT(*) > 1;
  `;
  console.log(`   Duplicate Security ISINs: ${duplicateSecurities.length}`);

  const duplicateHoldings = await prisma.$queryRaw`
    SELECT mutual_fund_id, security_id, portfolio_month, COUNT(*) as count 
    FROM fund_holdings 
    GROUP BY mutual_fund_id, security_id, portfolio_month 
    HAVING COUNT(*) > 1;
  `;
  console.log(`   Duplicate Holdings (Same Fund, Security, Month): ${duplicateHoldings.length}`);

  // 3. Asset Classification Summary
  console.log('\n3. Security Asset Classifications:');
  const assetTypes = await prisma.$queryRaw`
    SELECT asset_type, COUNT(*) as count 
    FROM securities 
    GROUP BY asset_type;
  `;
  assetTypes.forEach(a => console.log(`   ${a.asset_type}: ${a.count} securities`));

  // 4. Audit all 30 Verified Schemes
  console.log('\n4. All 30 Portfolio-Verified Schemes Audit:');
  const funds = await prisma.mutualFund.findMany({
    where: { portfolioStatus: 'PORTFOLIO_VERIFIED' },
    include: {
      amc: true,
      holdings: { include: { security: true } },
      syncLogs: { orderBy: { id: 'desc' }, take: 1 }
    },
    orderBy: { schemeCode: 'asc' }
  });

  let aggregateVerifiedAum = 0;
  let totalEquityHoldings = 0;
  let totalDebtHoldings = 0;
  let totalCashHoldings = 0;
  let totalMfUnitHoldings = 0;

  const schemeRows = [];

  funds.forEach((f, idx) => {
    const holdingCount = f.holdings.length;
    const pctSum = f.holdings.reduce((s, h) => s + Number(h.percentageOfNav), 0);
    const mvalSum = f.holdings.reduce((s, h) => s + Number(h.marketValueInInr), 0);
    const aumCr = Number(f.aumCrores || (mvalSum / 1e7));
    aggregateVerifiedAum += aumCr;

    f.holdings.forEach(h => {
      if (h.security.assetType === 'EQUITY') totalEquityHoldings++;
      else if (h.security.assetType === 'DEBT') totalDebtHoldings++;
      else if (h.security.assetType === 'CASH_EQUIVALENT') totalCashHoldings++;
      else if (h.security.assetType === 'MUTUAL_FUND_UNIT') totalMfUnitHoldings++;
    });

    const log = f.syncLogs[0] || {};
    schemeRows.push({
      idx: idx + 1,
      code: f.schemeCode,
      name: f.schemeName,
      isin: f.isin,
      amc: f.amc.name,
      holdings: holdingCount,
      pctSum: pctSum.toFixed(3),
      aumCr: aumCr.toFixed(2),
      source: log.source ? log.source.split(' ')[0] : 'N/A'
    });
  });

  console.log(`   Aggregate Verified AUM: ₹${aggregateVerifiedAum.toLocaleString('en-IN', { maximumFractionDigits: 2 })} Cr`);
  console.log(`   Holdings Breakdown: Equity: ${totalEquityHoldings} | Debt: ${totalDebtHoldings} | Cash: ${totalCashHoldings} | MF Units: ${totalMfUnitHoldings}`);
  console.log(`   Total Holding Records: ${totalEquityHoldings + totalDebtHoldings + totalCashHoldings + totalMfUnitHoldings}`);

  fs.writeFileSync(path.resolve(__dirname, 'task20_schemes.json'), JSON.stringify(schemeRows, null, 2));
  console.log('Scheme rows saved to task20_schemes.json');

  await prisma.$disconnect();
}

runAudit().catch(e => {
  console.error(e);
  process.exit(1);
});
