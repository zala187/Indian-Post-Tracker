const path = require('path');
const { PrismaClient } = require(path.resolve(__dirname, '../backend/node_modules/@prisma/client'));

async function investigate() {
  const prisma = new PrismaClient({
    datasources: { db: { url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker?schema=public' } }
  });

  try {
    console.log('=== INVESTIGATING AUM DISCREPANCY ===\n');

    // 1. Check portfolio months in fund_holdings
    const months = await prisma.$queryRaw`
      SELECT portfolio_month, COUNT(*) as holdings_count, SUM(market_value_in_inr)/10000000 as sum_cr
      FROM fund_holdings
      GROUP BY portfolio_month
      ORDER BY portfolio_month;
    `;
    console.log('Holdings by portfolio_month:');
    console.table(months);

    // 2. Check holdings by mutual_fund.portfolio_status
    const statusBreakdown = await prisma.$queryRaw`
      SELECT mf.portfolio_status, COUNT(fh.id) as holdings_count, SUM(fh.market_value_in_inr)/10000000 as sum_cr
      FROM fund_holdings fh
      JOIN mutual_funds mf ON fh.mutual_fund_id = mf.id
      GROUP BY mf.portfolio_status;
    `;
    console.log('Holdings by scheme portfolio_status:');
    console.table(statusBreakdown);

    // 3. Sum of mutual_funds.aum_crores for schemes WITH holdings vs WITHOUT holdings
    const schemeAum = await prisma.$queryRaw`
      SELECT 
        COUNT(*) as total_schemes,
        COUNT(CASE WHEN portfolio_status = 'PORTFOLIO_VERIFIED' THEN 1 END) as verified_schemes,
        SUM(aum_crores) as total_aum_all,
        SUM(CASE WHEN portfolio_status = 'PORTFOLIO_VERIFIED' THEN aum_crores ELSE 0 END) as verified_aum
      FROM mutual_funds;
    `;
    console.log('Mutual Funds AUM summary:');
    console.table(schemeAum);

    // 4. Compare scheme AUM vs sum of holdings per scheme
    const diffs = await prisma.$queryRaw`
      SELECT 
        mf.id, mf.scheme_code, mf.scheme_name, mf.aum_crores,
        SUM(fh.market_value_in_inr)/10000000 as holdings_sum_cr,
        (SUM(fh.market_value_in_inr)/10000000) - mf.aum_crores as diff_cr
      FROM mutual_funds mf
      JOIN fund_holdings fh ON mf.id = fh.mutual_fund_id
      GROUP BY mf.id, mf.scheme_code, mf.scheme_name, mf.aum_crores
      HAVING ABS((SUM(fh.market_value_in_inr)/10000000) - COALESCE(mf.aum_crores, 0)) > 1
      ORDER BY ABS((SUM(fh.market_value_in_inr)/10000000) - COALESCE(mf.aum_crores, 0)) DESC
      LIMIT 20;
    `;
    console.log('Top 20 discrepancies between Scheme AUM and sum of holdings:');
    console.table(diffs);

    // 5. Total holdings sum across ALL holdings
    const [holdingsTotal] = await prisma.$queryRaw`
      SELECT 
        SUM(market_value_in_inr)/10000000 as total_holdings_cr,
        SUM(CASE WHEN s.asset_type = 'EQUITY' THEN fh.market_value_in_inr ELSE 0 END)/10000000 as equity_cr,
        SUM(CASE WHEN s.asset_type = 'DEBT' THEN fh.market_value_in_inr ELSE 0 END)/10000000 as debt_cr,
        SUM(CASE WHEN s.asset_type = 'CASH_EQUIVALENT' THEN fh.market_value_in_inr ELSE 0 END)/10000000 as cash_cr,
        SUM(CASE WHEN s.asset_type = 'MUTUAL_FUND_UNIT' THEN fh.market_value_in_inr ELSE 0 END)/10000000 as fof_cr
      FROM fund_holdings fh
      JOIN securities s ON fh.security_id = s.id;
    `;
    console.log('Holdings Total by Asset Class (Direct SUM):', holdingsTotal);

    // 6. Schemes with aum_crores vs holdings sum
    const [totalsComp] = await prisma.$queryRaw`
      SELECT 
        (SELECT SUM(aum_crores) FROM mutual_funds WHERE portfolio_status = 'PORTFOLIO_VERIFIED') as verified_aum_sum,
        (SELECT SUM(market_value_in_inr)/10000000 FROM fund_holdings) as all_holdings_sum,
        (SELECT SUM(market_value_in_inr)/10000000 FROM fund_holdings fh JOIN mutual_funds mf ON fh.mutual_fund_id = mf.id WHERE mf.portfolio_status = 'PORTFOLIO_VERIFIED') as verified_holdings_sum
      ;
    `;
    console.log('Comparison of totals:', totalsComp);

    // 7. Check if there are schemes with aum_crores is NULL but have holdings
    const noAumWithHoldings = await prisma.$queryRaw`
      SELECT COUNT(DISTINCT mf.id) as count, SUM(fh.market_value_in_inr)/10000000 as holdings_sum_cr
      FROM mutual_funds mf
      JOIN fund_holdings fh ON mf.id = fh.mutual_fund_id
      WHERE mf.aum_crores IS NULL;
    `;
    console.log('Schemes with holdings but NULL aum_crores:', noAumWithHoldings);

  } catch (err) {
    console.error('Error:', err);
  } finally {
    await prisma.$disconnect();
  }
}

investigate();
