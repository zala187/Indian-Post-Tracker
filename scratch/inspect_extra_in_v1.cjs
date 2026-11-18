const path = require('path');
const { PrismaClient } = require(path.resolve(__dirname, '../backend/node_modules/@prisma/client'));

async function inspectExtraInV1() {
  const clientV1 = new PrismaClient({
    datasources: { db: { url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker?schema=public' } }
  });

  try {
    const schemes = await clientV1.$queryRawUnsafe(`
      SELECT s.id, s.scheme_code, s.scheme_name, s.category, s.latest_nav, s.nav_date, a.name as amc_name
      FROM mutual_funds s
      LEFT JOIN amcs a ON s.amc_id = a.id
      WHERE s.scheme_code IN ('150854', '153051', '153172');
    `);
    console.log('Extra 3 schemes in mf_tracker:');
    console.table(schemes);

    const extraHoldings = await clientV1.$queryRawUnsafe(`
      SELECT fh.id, fh.mutual_fund_id, s.isin, s.name as sec_name, fh.market_value_in_inr, fh.weight_percentage
      FROM fund_holdings fh
      JOIN securities s ON fh.security_id = s.id
      WHERE s.isin IN ('INE262H01013', 'INE299A01018', 'INE676A01010', 'INF247L01031', 'INE122R01018', 'INE703F01010', 'INE114B01019', 'INE528G08394', 'IN-CASH-TREPS');
    `);
    console.log('Extra holdings referencing those 9 securities in mf_tracker:');
    console.table(extraHoldings);

  } catch (err) {
    console.error('Error:', err);
  } finally {
    await clientV1.$disconnect();
  }
}

inspectExtraInV1();
