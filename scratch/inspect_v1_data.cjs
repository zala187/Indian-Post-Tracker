const path = require('path');
const { PrismaClient } = require(path.resolve(__dirname, '../backend/node_modules/@prisma/client'));

async function inspectV1Data() {
  const clientV1 = new PrismaClient({
    datasources: { db: { url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker?schema=public' } }
  });

  try {
    const fundsSample = await clientV1.$queryRawUnsafe(`
      SELECT id, scheme_code, scheme_name, category, aum_crores, expense_ratio, latest_nav, created_at
      FROM mutual_funds
      ORDER BY id
      LIMIT 10;
    `);
    console.log('Sample funds in mf_tracker:');
    console.table(fundsSample);

    const holdingFunds = await clientV1.$queryRawUnsafe(`
      SELECT mutual_fund_id, COUNT(*) as holdings_count
      FROM fund_holdings
      GROUP BY mutual_fund_id;
    `);
    console.log('Funds with holdings in mf_tracker:');
    console.table(holdingFunds);

    const minMaxDates = await clientV1.$queryRawUnsafe(`
      SELECT MIN(created_at) as min_created, MAX(created_at) as max_created
      FROM mutual_funds;
    `);
    console.log('Date range of mutual_funds in mf_tracker:', minMaxDates);

    const holdingsDates = await clientV1.$queryRawUnsafe(`
      SELECT MIN(holding_date) as min_date, MAX(holding_date) as max_date, MIN(created_at) as min_created, MAX(created_at) as max_created
      FROM fund_holdings;
    `);
    console.log('Date range of fund_holdings in mf_tracker:', holdingsDates);

  } catch (err) {
    console.error('Error:', err);
  } finally {
    await clientV1.$disconnect();
  }
}

inspectV1Data();
