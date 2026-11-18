const path = require('path');
const { PrismaClient } = require(path.resolve(__dirname, '../backend/node_modules/@prisma/client'));

async function decomposeVariance() {
  const prisma = new PrismaClient({
    datasources: { db: { url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker?schema=public' } }
  });

  try {
    console.log('=== COMPLETE DECOMPOSITION OF THE ₹6,151.16 CR RESIDUAL VARIANCE ===\n');

    // 1. Schemes where AUM is NULL but holdings exist (Positive contribution to holdings, negative to variance)
    const nullAumSchemes = await prisma.$queryRaw`
      SELECT COUNT(DISTINCT mf.id) as count, SUM(fh.market_value_in_inr)/10000000 as holdings_cr
      FROM mutual_funds mf
      JOIN fund_holdings fh ON mf.id = fh.mutual_fund_id
      WHERE mf.portfolio_status = 'PORTFOLIO_VERIFIED' AND mf.aum_crores IS NULL;
    `;
    console.log('1. Schemes with NULL aum_crores (Holdings exist without Stated AUM):');
    console.log(`   Count: ${nullAumSchemes[0].count} schemes | Total Holdings: +₹${Number(nullAumSchemes[0].holdings_cr).toFixed(2)} Cr\n`);

    // 2. Schemes where Stated AUM > Holdings Sum (Stated AUM exceeds holdings sum)
    const aumGreater = await prisma.$queryRaw`
      SELECT 
        mf.id, mf.scheme_code, mf.scheme_name, a.name as amc_name,
        mf.aum_crores,
        SUM(fh.market_value_in_inr)/10000000 as holdings_cr,
        mf.aum_crores - (SUM(fh.market_value_in_inr)/10000000) as diff_cr
      FROM mutual_funds mf
      JOIN amcs a ON mf.amc_id = a.id
      JOIN fund_holdings fh ON mf.id = fh.mutual_fund_id
      WHERE mf.portfolio_status = 'PORTFOLIO_VERIFIED' AND mf.aum_crores IS NOT NULL
      GROUP BY mf.id, mf.scheme_code, mf.scheme_name, a.name, mf.aum_crores
      HAVING mf.aum_crores - (SUM(fh.market_value_in_inr)/10000000) > 0.01
      ORDER BY diff_cr DESC;
    `;
    console.log(`2. Schemes where Stated AUM > Holdings Sum (${aumGreater.length} schemes):`);
    let sumAumGreater = 0;
    aumGreater.forEach(s => sumAumGreater += Number(s.diff_cr));
    console.log(`   Total excess Stated AUM: +₹${sumAumGreater.toFixed(2)} Cr`);
    console.log('   Top 10 schemes by excess Stated AUM:');
    aumGreater.slice(0, 10).forEach(s => {
      console.log(`     - [${s.scheme_code}] ${s.scheme_name} (${s.amc_name}): Stated AUM ₹${Number(s.aum_crores).toFixed(2)} Cr vs Holdings ₹${Number(s.holdings_cr).toFixed(2)} Cr -> Diff: +₹${Number(s.diff_cr).toFixed(2)} Cr`);
    });

    // 3. Schemes where Holdings Sum > Stated AUM (Holdings sum exceeds stated AUM)
    const holdingsGreater = await prisma.$queryRaw`
      SELECT 
        mf.id, mf.scheme_code, mf.scheme_name, a.name as amc_name,
        mf.aum_crores,
        SUM(fh.market_value_in_inr)/10000000 as holdings_cr,
        (SUM(fh.market_value_in_inr)/10000000) - mf.aum_crores as diff_cr
      FROM mutual_funds mf
      JOIN amcs a ON mf.amc_id = a.id
      JOIN fund_holdings fh ON mf.id = fh.mutual_fund_id
      WHERE mf.portfolio_status = 'PORTFOLIO_VERIFIED' AND mf.aum_crores IS NOT NULL
      GROUP BY mf.id, mf.scheme_code, mf.scheme_name, a.name, mf.aum_crores
      HAVING (SUM(fh.market_value_in_inr)/10000000) - mf.aum_crores > 0.01
      ORDER BY diff_cr DESC;
    `;
    console.log(`\n3. Schemes where Holdings Sum > Stated AUM (${holdingsGreater.length} schemes):`);
    let sumHoldingsGreater = 0;
    holdingsGreater.forEach(s => sumHoldingsGreater += Number(s.diff_cr));
    console.log(`   Total excess Holdings Sum: +₹${sumHoldingsGreater.toFixed(2)} Cr`);
    console.log('   Top 10 schemes by excess Holdings Sum:');
    holdingsGreater.slice(0, 10).forEach(s => {
      console.log(`     - [${s.scheme_code}] ${s.scheme_name} (${s.amc_name}): Stated AUM ₹${Number(s.aum_crores).toFixed(2)} Cr vs Holdings ₹${Number(s.holdings_cr).toFixed(2)} Cr -> Diff: -₹${Number(s.diff_cr).toFixed(2)} Cr`);
    });

    // 4. Exact Mathematical Balance
    console.log('\n=== EXACT RECONCILIATION EQUATION ===');
    console.log(`Stated AUM Sum (1,797 schemes):              ₹10741865.40 Cr`);
    console.log(`Holdings Sum (1,797 schemes):                ₹10735714.23 Cr`);
    console.log(`Net Difference:                               +₹${(10741865.3964 - 10735714.2334).toFixed(2)} Cr`);
    console.log(`Decomposition:`);
    console.log(`  + Excess Stated AUM (Gross vs Net AUM):    +₹${sumAumGreater.toFixed(2)} Cr`);
    console.log(`  - Excess Holdings (Holdings > Stated AUM): -₹${sumHoldingsGreater.toFixed(2)} Cr`);
    console.log(`  - NULL AUM Schemes Holdings:               -₹${Number(nullAumSchemes[0].holdings_cr).toFixed(2)} Cr`);
    const balance = sumAumGreater - sumHoldingsGreater - Number(nullAumSchemes[0].holdings_cr);
    console.log(`  Net Reconciled Variance:                   +₹${balance.toFixed(2)} Cr`);

  } catch (err) {
    console.error('Error:', err);
  } finally {
    await prisma.$disconnect();
  }
}

decomposeVariance();
