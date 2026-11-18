const path = require('path');
const { PrismaClient } = require(path.resolve(__dirname, '../backend/node_modules/@prisma/client'));

const prisma = new PrismaClient({
  datasources: {
    db: { url: 'postgresql://mf_app_user:mf_app_password_2026@localhost:5432/mf_tracker?schema=public' }
  }
});

async function testFullRowHash() {
  try {
    const startTime = Date.now();
    // Deterministic canonical string per row:
    // id|mutual_fund_id|security_id|portfolio_month|quantity|market_value_in_inr|percentage_of_nav|created_at
    // Ordered by id ASC
    const [result] = await prisma.$queryRawUnsafe(`
      SELECT 
        count(*) as row_count,
        encode(sha256(string_agg(
          id::text || '|' ||
          mutual_fund_id::text || '|' ||
          security_id::text || '|' ||
          to_char(portfolio_month, 'YYYY-MM-DD') || '|' ||
          coalesce(to_char(quantity, 'FM99999999999990.0000'), 'NULL') || '|' ||
          to_char(market_value_in_inr, 'FM9999999999999990.00') || '|' ||
          to_char(percentage_of_nav, 'FM990.000') || '|' ||
          to_char(created_at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.US"Z"'),
          E'\\n' ORDER BY id
        )::bytea), 'hex') as full_row_sha256
      FROM fund_holdings;
    `);

    const elapsed = Date.now() - startTime;
    console.log('ROW_COUNT:', Number(result.row_count));
    console.log('FULL_ROW_SHA256:', result.full_row_sha256);
    console.log('ELAPSED_MS:', elapsed);
  } catch (e) {
    console.error('Error:', e);
  } finally {
    await prisma.$disconnect();
  }
}
testFullRowHash();
