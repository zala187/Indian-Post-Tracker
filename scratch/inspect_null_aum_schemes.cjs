const path = require('path');
const { PrismaClient } = require(path.resolve(__dirname, '../backend/node_modules/@prisma/client'));

async function inspectNullAumSchemes() {
  const prisma = new PrismaClient({
    datasources: { db: { url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker?schema=public' } }
  });

  try {
    console.log('=== INSPECTING ALL SCHEMES WITH NULL AUM THAT HAVE HOLDINGS ===\n');

    const schemes = await prisma.$queryRaw`
      SELECT 
        mf.id,
        mf.scheme_code,
        mf.scheme_name,
        a.name as amc_name,
        fh.portfolio_month,
        COUNT(fh.id) as holdings_count,
        SUM(fh.market_value_in_inr)/10000000 as holdings_total_cr,
        (SELECT source FROM batch_sync_logs bsl WHERE bsl.mutual_fund_id = mf.id ORDER BY bsl.started_at DESC LIMIT 1) as source_document
      FROM mutual_funds mf
      JOIN amcs a ON mf.amc_id = a.id
      JOIN fund_holdings fh ON mf.id = fh.mutual_fund_id
      WHERE mf.aum_crores IS NULL
      GROUP BY mf.id, mf.scheme_code, mf.scheme_name, a.name, fh.portfolio_month
      ORDER BY holdings_total_cr DESC;
    `;

    console.log(`Found ${schemes.length} schemes with NULL AUM:`);
    let totalHoldingsSum = 0;
    schemes.forEach((s, idx) => {
      totalHoldingsSum += Number(s.holdings_total_cr);
      console.log(`\n[${idx + 1}] Scheme Code: ${s.scheme_code}`);
      console.log(`    Scheme Name:    ${s.scheme_name}`);
      console.log(`    AMC:            ${s.amc_name}`);
      console.log(`    Portfolio Month:${s.portfolio_month ? s.portfolio_month.toISOString().split('T')[0] : 'NULL'}`);
      console.log(`    Holdings Count: ${s.holdings_count}`);
      console.log(`    Holdings Sum:   ₹${Number(s.holdings_total_cr).toFixed(4)} Cr`);
      console.log(`    Source Document:${s.source_document}`);
    });

    console.log(`\n======================================================================`);
    console.log(`Total Holdings Value for 14 NULL AUM Schemes: ₹${totalHoldingsSum.toFixed(4)} Crores`);
    console.log(`Matches reported ₹6,701.41 Cr?: ${Math.abs(totalHoldingsSum - 6701.4131) < 0.01}`);
    console.log(`======================================================================\n`);

  } catch (err) {
    console.error('Error:', err);
  } finally {
    await prisma.$disconnect();
  }
}

inspectNullAumSchemes();
