const path = require('path');
const { PrismaClient } = require(path.resolve(__dirname, '../backend/node_modules/@prisma/client'));

const prisma = new PrismaClient({
  datasources: { db: { url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker?schema=public' } }
});

async function run() {
  try {
    // 1. Stated AUM sum vs Holdings sum
    const overall = await prisma.$queryRaw`
      WITH scheme_holdings AS (
        SELECT 
          mf.id,
          mf.scheme_code,
          mf.aum_crores::numeric as aum_crores,
          (SUM(fh.market_value_in_inr) / 10000000.0)::numeric as holdings_cr
        FROM mutual_funds mf
        LEFT JOIN fund_holdings fh ON mf.id = fh.mutual_fund_id
        WHERE mf.portfolio_status = 'PORTFOLIO_VERIFIED'
        GROUP BY mf.id, mf.scheme_code, mf.aum_crores
      )
      SELECT 
        COUNT(*) as total_verified_schemes,
        COUNT(CASE WHEN aum_crores IS NOT NULL THEN 1 END) as schemes_with_aum,
        COUNT(CASE WHEN aum_crores IS NULL THEN 1 END) as schemes_null_aum,
        SUM(aum_crores)::text as total_stated_aum,
        SUM(holdings_cr)::text as total_holdings_cr,
        (SUM(aum_crores) - SUM(holdings_cr))::text as net_variance
      FROM scheme_holdings;
    `;
    console.log('1. OVERALL STATS:');
    console.log(overall[0]);

    // 2. Component decomposition at exact database precision
    const decomp = await prisma.$queryRaw`
      WITH scheme_holdings AS (
        SELECT 
          mf.id,
          mf.scheme_code,
          mf.scheme_name,
          mf.aum_crores::numeric as aum_crores,
          (SUM(fh.market_value_in_inr) / 10000000.0)::numeric as holdings_cr
        FROM mutual_funds mf
        JOIN fund_holdings fh ON mf.id = fh.mutual_fund_id
        WHERE mf.portfolio_status = 'PORTFOLIO_VERIFIED'
        GROUP BY mf.id, mf.scheme_code, mf.scheme_name, mf.aum_crores
      )
      SELECT
        -- NULL AUM
        COUNT(CASE WHEN aum_crores IS NULL THEN 1 END)::text as null_aum_count,
        COALESCE(SUM(CASE WHEN aum_crores IS NULL THEN holdings_cr ELSE 0 END), 0)::text as null_aum_holdings_cr,

        -- AUM > Holdings (diff > 0)
        COUNT(CASE WHEN aum_crores IS NOT NULL AND aum_crores > holdings_cr THEN 1 END)::text as aum_gt_holdings_count,
        COALESCE(SUM(CASE WHEN aum_crores IS NOT NULL AND aum_crores > holdings_cr THEN aum_crores - holdings_cr ELSE 0 END), 0)::text as aum_gt_holdings_diff_cr,

        -- Holdings > AUM (diff > 0)
        COUNT(CASE WHEN aum_crores IS NOT NULL AND holdings_cr > aum_crores THEN 1 END)::text as holdings_gt_aum_count,
        COALESCE(SUM(CASE WHEN aum_crores IS NOT NULL AND holdings_cr > aum_crores THEN holdings_cr - aum_crores ELSE 0 END), 0)::text as holdings_gt_aum_diff_cr,

        -- Exact equal
        COUNT(CASE WHEN aum_crores IS NOT NULL AND aum_crores = holdings_cr THEN 1 END)::text as exact_equal_count,

        -- With threshold > 0.01 (as in decompose_variance.cjs)
        COUNT(CASE WHEN aum_crores IS NOT NULL AND (aum_crores - holdings_cr) > 0.01 THEN 1 END)::text as aum_gt_001_count,
        COALESCE(SUM(CASE WHEN aum_crores IS NOT NULL AND (aum_crores - holdings_cr) > 0.01 THEN aum_crores - holdings_cr ELSE 0 END), 0)::text as aum_gt_001_diff_cr,

        COUNT(CASE WHEN aum_crores IS NOT NULL AND (holdings_cr - aum_crores) > 0.01 THEN 1 END)::text as holdings_gt_001_count,
        COALESCE(SUM(CASE WHEN aum_crores IS NOT NULL AND (holdings_cr - aum_crores) > 0.01 THEN holdings_cr - aum_crores ELSE 0 END), 0)::text as holdings_gt_001_diff_cr,

        -- Micro variances (0 < diff <= 0.01)
        COUNT(CASE WHEN aum_crores IS NOT NULL AND (aum_crores - holdings_cr) > 0 AND (aum_crores - holdings_cr) <= 0.01 THEN 1 END)::text as micro_aum_gt_count,
        COALESCE(SUM(CASE WHEN aum_crores IS NOT NULL AND (aum_crores - holdings_cr) > 0 AND (aum_crores - holdings_cr) <= 0.01 THEN aum_crores - holdings_cr ELSE 0 END), 0)::text as micro_aum_gt_diff_cr,

        COUNT(CASE WHEN aum_crores IS NOT NULL AND (holdings_cr - aum_crores) > 0 AND (holdings_cr - aum_crores) <= 0.01 THEN 1 END)::text as micro_holdings_gt_count,
        COALESCE(SUM(CASE WHEN aum_crores IS NOT NULL AND (holdings_cr - aum_crores) > 0 AND (holdings_cr - aum_crores) <= 0.01 THEN holdings_cr - aum_crores ELSE 0 END), 0)::text as micro_holdings_gt_diff_cr
      FROM scheme_holdings;
    `;
    console.log('\n2. DECOMPOSITION STATS:');
    console.log(decomp[0]);

    // 3. Inspect micro variance schemes
    const microSchemes = await prisma.$queryRaw`
      WITH scheme_holdings AS (
        SELECT 
          mf.id,
          mf.scheme_code,
          mf.scheme_name,
          mf.aum_crores::numeric as aum_crores,
          (SUM(fh.market_value_in_inr) / 10000000.0)::numeric as holdings_cr
        FROM mutual_funds mf
        JOIN fund_holdings fh ON mf.id = fh.mutual_fund_id
        WHERE mf.portfolio_status = 'PORTFOLIO_VERIFIED' AND mf.aum_crores IS NOT NULL
        GROUP BY mf.id, mf.scheme_code, mf.scheme_name, mf.aum_crores
      )
      SELECT 
        scheme_code, scheme_name, aum_crores::text, holdings_cr::text,
        (aum_crores - holdings_cr)::text as diff_cr
      FROM scheme_holdings
      WHERE ABS(aum_crores - holdings_cr) > 0 AND ABS(aum_crores - holdings_cr) <= 0.01
      ORDER BY ABS(aum_crores - holdings_cr) DESC;
    `;
    console.log('\n3. MICRO VARIANCE SCHEMES (0 < diff <= 0.01):', microSchemes.length);
    microSchemes.forEach(s => console.log(`   ${s.scheme_code} | diff: ${s.diff_cr} | aum: ${s.aum_crores} | holdings: ${s.holdings_cr} | ${s.scheme_name}`));

    // 4. Exact check on rounding vs unrounded
    const aumGt = Number(decomp[0].aum_gt_holdings_diff_cr);
    const hldGt = Number(decomp[0].holdings_gt_aum_diff_cr);
    const nullAum = Number(decomp[0].null_aum_holdings_cr);
    console.log('\n4. EQUATION WITH EXACT UNFILTERED SUMS:');
    console.log(`   Gross excess AUM (all ${decomp[0].aum_gt_holdings_count} schemes):  +${decomp[0].aum_gt_holdings_diff_cr}`);
    console.log(`   Excess Holdings (all ${decomp[0].holdings_gt_aum_count} schemes):   -${decomp[0].holdings_gt_aum_diff_cr}`);
    console.log(`   NULL AUM Holdings (${decomp[0].null_aum_count} schemes):             -${decomp[0].null_aum_holdings_cr}`);
    console.log(`   Calculated Net: ${aumGt - hldGt - nullAum}`);

    console.log('\n5. EQUATION WITH > 0.01 FILTER (decompose_variance.cjs):');
    console.log(`   aum_gt_001_diff_cr (${decomp[0].aum_gt_001_count} schemes):       +${decomp[0].aum_gt_001_diff_cr}`);
    console.log(`   holdings_gt_001_diff_cr (${decomp[0].holdings_gt_001_count} schemes): -${decomp[0].holdings_gt_001_diff_cr}`);
    console.log(`   null_aum_holdings_cr (${decomp[0].null_aum_count} schemes):          -${decomp[0].null_aum_holdings_cr}`);
    const num001A = Number(decomp[0].aum_gt_001_diff_cr);
    const num001H = Number(decomp[0].holdings_gt_001_diff_cr);
    console.log(`   Calculated Net (unrounded > 0.01): ${num001A - num001H - nullAum}`);
    console.log(`   Calculated Net (with 2-decimal rounded figures): 20509.90 - 7657.36 - 6701.41 = ${(20509.90 - 7657.36 - 6701.41).toFixed(4)}`);

  } catch (err) {
    console.error('Error:', err);
  } finally {
    await prisma.$disconnect();
  }
}

run();
