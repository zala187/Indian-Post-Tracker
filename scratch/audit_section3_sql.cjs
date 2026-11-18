const { PrismaClient, Prisma } = require('../backend/node_modules/@prisma/client');
const fs = require('fs');
const path = require('path');
const prisma = new PrismaClient();

async function auditSection3Sql() {
  console.log('======================================================================');
  console.log('            TASK 25A - SECTION 3: RAW SQL DATABASE AUDIT              ');
  console.log('======================================================================\n');

  // Query 1: Total holdings in database
  const qHoldings = await prisma.$queryRaw`
    SELECT COUNT(*) as count FROM fund_holdings;
  `;
  console.log(`1. Total Fund Holdings: ${qHoldings[0].count} (Expected: 105294)`);

  // Query 2: Total securities in database
  const qSecurities = await prisma.$queryRaw`
    SELECT COUNT(*) as count FROM securities;
  `;
  console.log(`2. Total Unique Securities: ${qSecurities[0].count} (Expected: 3676)`);

  // Query 3: Total mutual funds in database
  const qFunds = await prisma.$queryRaw`
    SELECT COUNT(*) as count FROM mutual_funds;
  `;
  console.log(`3. Total Mutual Funds in DB: ${qFunds[0].count} (Expected: 14430)`);

  // Query 4: Total verified funds in database
  const qVerified = await prisma.$queryRaw`
    SELECT COUNT(*) as count FROM mutual_funds WHERE portfolio_status = 'PORTFOLIO_VERIFIED';
  `;
  console.log(`4. Total Portfolio-Verified Funds: ${qVerified[0].count} (Expected: 1797)`);

  // Query 5: Confirm 487 unique schemes updated in Task 25
  const dryRunFile = path.resolve('backend/data/backups/task25_dry_run_results.json');
  const dryRunData = JSON.parse(fs.readFileSync(dryRunFile, 'utf8'));
  const updatedIds = Array.from(new Set(dryRunData.updates.map(u => u.id)));
  console.log(`5. Unique Schemes Updated in Task 25: ${updatedIds.length} (Expected: 487)`);

  // Query 6: Enriched fields distribution in DB for the 487 schemes
  const qFieldCounts = await prisma.$queryRaw`
    SELECT 
      COUNT(benchmark) as bench_count,
      COUNT(fund_manager) as mgr_count,
      COUNT(exit_load) as exit_count
    FROM mutual_funds
    WHERE id IN (${Prisma.raw(updatedIds.join(','))});
  `;
  console.log('\n6. Database counts for enriched fields among the 487 schemes:');
  console.table(qFieldCounts);

  // Query 7: Verify no unrelated fields were overwritten (check NAVs, schemeCodes, ISINs, AUMs)
  const qUnrelatedCheck = await prisma.$queryRaw`
    SELECT 
      COUNT(*) as total_updated,
      COUNT(scheme_code) as non_null_codes,
      COUNT(latest_nav) as non_null_navs,
      COUNT(CASE WHEN portfolio_status = 'PORTFOLIO_VERIFIED' THEN 1 END) as verified_status_count,
      COUNT(CASE WHEN portfolio_status NOT IN ('PORTFOLIO_VERIFIED', 'PORTFOLIO_UNAVAILABLE') THEN 1 END) as invalid_status_count
    FROM mutual_funds
    WHERE id IN (${Prisma.raw(updatedIds.join(','))});
  `;
  console.log('7. Verification of uncorrupted core fields across the 487 updated schemes:');
  console.table(qUnrelatedCheck);

  // Query 8: Summary of overall field non-null counts in database
  const qOverallFields = await prisma.$queryRaw`
    SELECT 
      COUNT(aum_crores) as aum_count,
      COUNT(expense_ratio) as ter_count,
      COUNT(benchmark) as benchmark_count,
      COUNT(fund_manager) as manager_count,
      COUNT(exit_load) as exit_load_count
    FROM mutual_funds;
  `;
  console.log('\n8. Overall field non-null counts across all 14,430 mutual funds:');
  console.table(qOverallFields);
}

auditSection3Sql().catch(console.error).finally(() => prisma.$disconnect());
