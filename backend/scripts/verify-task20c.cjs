const { PrismaClient } = require('../node_modules/@prisma/client');
const fs = require('fs');
const path = require('path');

const prisma = new PrismaClient({
  datasources: {
    db: { url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker_v2?schema=public' }
  }
});

async function runAudit() {
  console.log('================================================================================');
  console.log('TASK 20C AUDIT: VERIFYING POSTGRESQL PRECISION, SCHEME 122639 & AGGREGATE AUM');
  console.log('================================================================================\n');

  // 1. Column Definition in PostgreSQL
  const columnInfo = await prisma.$queryRaw`
    SELECT column_name, data_type, numeric_precision, numeric_scale
    FROM information_schema.columns
    WHERE table_name = 'mutual_funds' AND column_name = 'aum_crores';
  `;
  console.log('PostgreSQL Column Definition:');
  console.log(columnInfo);

  // 2. Scheme 122639 Stored Value
  const fund122639 = await prisma.mutualFund.findUnique({
    where: { schemeCode: '122639' },
    select: {
      id: true,
      schemeCode: true,
      schemeName: true,
      aumCrores: true
    }
  });
  console.log('\nScheme 122639 Database Record:');
  console.log(`  ID: ${fund122639.id}`);
  console.log(`  Code: ${fund122639.schemeCode}`);
  console.log(`  Name: ${fund122639.schemeName}`);
  console.log(`  Stored aumCrores (raw Prisma Decimal): ${fund122639.aumCrores}`);
  console.log(`  String representation: ${fund122639.aumCrores.toString()}`);
  console.log(`  Numeric representation: ${Number(fund122639.aumCrores)}`);

  // Verify exact precision
  const rawSqlResult = await prisma.$queryRaw`
    SELECT scheme_code, aum_crores, aum_crores::text as text_val
    FROM mutual_funds
    WHERE scheme_code = '122639';
  `;
  console.log('  Direct SQL cast to text:', rawSqlResult);

  // 3. Audit All 30 Schemes
  const allVerifiedFunds = await prisma.mutualFund.findMany({
    where: { portfolioStatus: 'PORTFOLIO_VERIFIED' },
    include: {
      holdings: { select: { marketValueInInr: true, percentageOfNav: true } }
    },
    orderBy: { schemeCode: 'asc' }
  });

  console.log(`\nAuditing all ${allVerifiedFunds.length} portfolio-verified schemes:`);
  console.log('--------------------------------------------------------------------------------------------------------------');
  console.log('Code     | Stored aum_crores  | Holdings Sum (Cr)   | Method AUM (Cr)     | Holdings | Name');
  console.log('--------------------------------------------------------------------------------------------------------------');

  let documentedMethodSum = 0;
  let holdingsMarketValueSum = 0;
  const fundsDetail = [];

  for (const f of allVerifiedFunds) {
    const mvalSumInr = f.holdings.reduce((sum, h) => sum + Number(h.marketValueInInr || 0), 0);
    const mvalCr = mvalSumInr / 1e7;
    const aumCol = f.aumCrores !== null ? Number(f.aumCrores) : null;
    const methodAum = aumCol !== null ? aumCol : mvalCr;

    documentedMethodSum += methodAum;
    holdingsMarketValueSum += mvalCr;

    console.log(
      `${f.schemeCode.padEnd(8)} | ` +
      `${(aumCol !== null ? aumCol.toFixed(4) : 'NULL').padStart(18)} | ` +
      `${mvalCr.toFixed(4).padStart(19)} | ` +
      `${methodAum.toFixed(4).padStart(19)} | ` +
      `${String(f.holdings.length).padStart(8)} | ` +
      `${f.schemeName}`
    );

    fundsDetail.push({
      schemeCode: f.schemeCode,
      schemeName: f.schemeName,
      storedAumCrores: aumCol !== null ? f.aumCrores.toString() : null,
      holdingsMarketValueCrores: mvalCr,
      effectiveAumCrores: methodAum,
      holdingsCount: f.holdings.length
    });
  }

  console.log('--------------------------------------------------------------------------------------------------------------');
  console.log(`Documented Method Aggregate AUM (30 schemes): ₹${documentedMethodSum.toFixed(4)} Cr`);
  console.log(`Holdings Market Value Aggregate AUM (30 schemes): ₹${holdingsMarketValueSum.toFixed(4)} Cr`);

  const officialWorkbookSum = 739590.7175;
  const diffMethodVsOfficial = documentedMethodSum - officialWorkbookSum;
  console.log(`\nComparison to Exact Official Workbook Sum:`);
  console.log(`  Documented Method Aggregate: ₹${documentedMethodSum.toFixed(4)} Cr`);
  console.log(`  Official Workbook Aggregate: ₹${officialWorkbookSum.toFixed(4)} Cr`);
  console.log(`  Difference: ₹${diffMethodVsOfficial.toFixed(6)} Cr`);

  // 4. Counts check
  const totalFunds = await prisma.mutualFund.count();
  const verifiedCount = await prisma.mutualFund.count({ where: { portfolioStatus: 'PORTFOLIO_VERIFIED' } });
  const unavailableCount = await prisma.mutualFund.count({ where: { portfolioStatus: 'PORTFOLIO_UNAVAILABLE' } });
  const totalHoldings = await prisma.fundHolding.count();
  const totalSecurities = await prisma.security.count();
  const totalSyncLogs = await prisma.batchSyncLog.count();

  console.log('\nMaster Counts:');
  console.log(`  Total mutual_funds: ${totalFunds} (Expected: 14,430)`);
  console.log(`  Verified schemes: ${verifiedCount} (Expected: 30)`);
  console.log(`  Unavailable schemes: ${unavailableCount} (Expected: 14,400)`);
  console.log(`  Total holdings: ${totalHoldings} (Expected: 2,109)`);
  console.log(`  Total securities: ${totalSecurities} (Expected: 703)`);
  console.log(`  Total sync logs: ${totalSyncLogs} (Expected: 57)`);

  const auditReportData = {
    columnInfo,
    fund122639: {
      id: fund122639.id,
      schemeCode: fund122639.schemeCode,
      schemeName: fund122639.schemeName,
      storedValueString: fund122639.aumCrores.toString(),
      storedValueNumber: Number(fund122639.aumCrores)
    },
    rawSqlResult,
    documentedMethodSum,
    holdingsMarketValueSum,
    officialWorkbookSum,
    diffMethodVsOfficial,
    totalFunds,
    verifiedCount,
    unavailableCount,
    totalHoldings,
    totalSecurities,
    totalSyncLogs,
    fundsDetail
  };

  fs.writeFileSync(
    path.join(__dirname, 'task20c_audit_results.json'),
    JSON.stringify(auditReportData, null, 2)
  );
  console.log('\nSaved full audit data to task20c_audit_results.json');

  await prisma.$disconnect();
}

runAudit().catch(console.error);
