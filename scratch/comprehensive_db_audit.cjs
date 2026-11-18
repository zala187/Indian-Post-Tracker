const path = require('path');
const { PrismaClient } = require(path.resolve(__dirname, '../backend/node_modules/@prisma/client'));

async function auditDatabase() {
  const prisma = new PrismaClient({
    datasources: { db: { url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker?schema=public' } }
  });

  try {
    console.log('======================================================================');
    console.log('   COMPREHENSIVE FINAL AUDIT REPORT: mf_tracker (POSTGRESQL 18.6)     ');
    console.log('======================================================================\n');

    // 1. Connection & DB Name
    const [dbInfo] = await prisma.$queryRaw`
      SELECT current_database() as database_name, current_user as db_user, version() as pg_version;
    `;
    console.log(`Database Name:     ${dbInfo.database_name}`);
    console.log(`Connected User:    ${dbInfo.db_user}`);
    console.log(`PostgreSQL Version:${dbInfo.pg_version.split(' on ')[0]}`);

    // 2. Table Counts
    const totalFunds = await prisma.mutualFund.count();
    const totalAmcs = await prisma.amc.count();
    const totalSecurities = await prisma.security.count();
    const totalHoldings = await prisma.fundHolding.count();
    const totalSyncLogs = await prisma.batchSyncLog.count();

    console.log(`\nCore Counts:`);
    console.log(`  Total AMCs:                    ${totalAmcs}`);
    console.log(`  Total Mutual Fund Schemes:     ${totalFunds}`);
    console.log(`  Total Master Securities:       ${totalSecurities}`);
    console.log(`  Total Fund Holdings:           ${totalHoldings}`);
    console.log(`  Total Batch Sync Logs:         ${totalSyncLogs}`);

    // 3. Scheme Status Breakdown
    const amfiVerified = await prisma.mutualFund.count({ where: { amfiStatus: 'AMFI_MASTER_VERIFIED' } });
    const portfolioVerified = await prisma.mutualFund.count({ where: { portfolioStatus: 'PORTFOLIO_VERIFIED' } });
    const portfolioUnavailable = await prisma.mutualFund.count({ where: { portfolioStatus: 'PORTFOLIO_UNAVAILABLE' } });

    console.log(`\nScheme Status Breakdown:`);
    console.log(`  AMFI Master Verified:          ${amfiVerified} (${((amfiVerified/totalFunds)*100).toFixed(2)}%)`);
    console.log(`  Portfolio Verified Schemes:    ${portfolioVerified} (${((portfolioVerified/totalFunds)*100).toFixed(2)}%)`);
    console.log(`  Portfolio Unavailable Schemes: ${portfolioUnavailable} (${((portfolioUnavailable/totalFunds)*100).toFixed(2)}%)`);

    // 4. Duplicate Check
    const dupSchemes = await prisma.$queryRaw`
      SELECT scheme_code, COUNT(*) as cnt
      FROM mutual_funds
      GROUP BY scheme_code
      HAVING COUNT(*) > 1;
    `;
    console.log(`\nDuplicate Scheme Codes:        ${dupSchemes.length}`);

    const dupHoldings = await prisma.$queryRaw`
      SELECT mutual_fund_id, security_id, portfolio_month, COUNT(*) as cnt
      FROM fund_holdings
      GROUP BY mutual_fund_id, security_id, portfolio_month
      HAVING COUNT(*) > 1;
    `;
    console.log(`Duplicate Holding Tuples:      ${dupHoldings.length}`);

    // 5. Metadata Field Coverage Breakdown
    const [metaStats] = await prisma.$queryRaw`
      SELECT 
        COUNT(CASE WHEN latest_nav IS NOT NULL THEN 1 END) as nav_count,
        COUNT(CASE WHEN nav_date IS NOT NULL THEN 1 END) as nav_date_count,
        COUNT(CASE WHEN isin IS NOT NULL THEN 1 END) as isin_count,
        COUNT(CASE WHEN expense_ratio IS NOT NULL THEN 1 END) as ter_count,
        COUNT(CASE WHEN aum_crores IS NOT NULL THEN 1 END) as aum_count,
        COUNT(CASE WHEN benchmark IS NOT NULL THEN 1 END) as benchmark_count,
        COUNT(CASE WHEN fund_manager IS NOT NULL THEN 1 END) as manager_count,
        COUNT(CASE WHEN exit_load IS NOT NULL THEN 1 END) as exit_load_count,
        COUNT(CASE WHEN is_fof IS TRUE THEN 1 END) as fof_count
      FROM mutual_funds;
    `;

    console.log(`\nMetadata Field Coverage Breakdown (out of ${totalFunds} schemes):`);
    console.log(`  - Latest NAV:          ${metaStats.nav_count} (${((Number(metaStats.nav_count)/totalFunds)*100).toFixed(2)}%)`);
    console.log(`  - NAV Date:            ${metaStats.nav_date_count} (${((Number(metaStats.nav_date_count)/totalFunds)*100).toFixed(2)}%)`);
    console.log(`  - Growth ISIN:         ${metaStats.isin_count} (${((Number(metaStats.isin_count)/totalFunds)*100).toFixed(2)}%)`);
    console.log(`  - Expense Ratio (TER): ${metaStats.ter_count} (${((Number(metaStats.ter_count)/totalFunds)*100).toFixed(2)}%)`);
    console.log(`  - Scheme AUM (₹ Cr):   ${metaStats.aum_count} (${((Number(metaStats.aum_count)/totalFunds)*100).toFixed(2)}%)`);
    console.log(`  - Benchmark:           ${metaStats.benchmark_count} (${((Number(metaStats.benchmark_count)/totalFunds)*100).toFixed(2)}%)`);
    console.log(`  - Fund Manager:        ${metaStats.manager_count} (${((Number(metaStats.manager_count)/totalFunds)*100).toFixed(2)}%)`);
    console.log(`  - Exit Load:           ${metaStats.exit_load_count} (${((Number(metaStats.exit_load_count)/totalFunds)*100).toFixed(2)}%)`);
    console.log(`  - Fund of Funds (isFoF):${metaStats.fof_count} (${((Number(metaStats.fof_count)/totalFunds)*100).toFixed(2)}%)`);

    // 6. Securities & Holdings Distribution
    const secDist = await prisma.$queryRaw`
      SELECT asset_type, COUNT(*) as count
      FROM securities
      GROUP BY asset_type
      ORDER BY count DESC;
    `;
    console.log(`\nMaster Securities by Asset Type:`);
    secDist.forEach(s => console.log(`  - ${s.asset_type}: ${s.count}`));

    const holdingsDist = await prisma.$queryRaw`
      SELECT s.asset_type, COUNT(fh.id) as holdings_count, SUM(fh.market_value_in_inr) as total_val_inr
      FROM fund_holdings fh
      JOIN securities s ON fh.security_id = s.id
      GROUP BY s.asset_type
      ORDER BY holdings_count DESC;
    `;
    console.log(`\nHoldings Rows by Asset Type:`);
    holdingsDist.forEach(h => {
      const valCr = Number(h.total_val_inr) / 10000000;
      console.log(`  - ${h.asset_type}: ${h.holdings_count} rows | ₹${valCr.toFixed(2)} Cr`);
    });

    // 7. Verified Portfolio Total AUM
    const [aumSum] = await prisma.$queryRaw`
      SELECT SUM(aum_crores) as total_aum
      FROM mutual_funds
      WHERE portfolio_status = 'PORTFOLIO_VERIFIED';
    `;
    console.log(`\nTotal Reconciled Verified Portfolio AUM: ₹${Number(aumSum.total_aum).toFixed(2)} Crores`);

  } catch (err) {
    console.error('Audit Error:', err);
  } finally {
    await prisma.$disconnect();
  }
}

auditDatabase();
