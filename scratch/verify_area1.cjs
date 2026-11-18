const path = require('path');
const { PrismaClient } = require(path.resolve(__dirname, '../backend/node_modules/@prisma/client'));

const prisma = new PrismaClient({
  datasources: { db: { url: 'postgresql://mf_app_user:mf_app_password_2026@localhost:5432/mf_tracker?schema=public' } }
});

async function verifyArea1() {
  try {
    // Check max and min numeric values
    const [stats] = await prisma.$queryRawUnsafe(`
      SELECT 
        max(quantity) as max_qty,
        min(quantity) as min_qty,
        max(market_value_in_inr) as max_mv,
        min(market_value_in_inr) as min_mv,
        max(percentage_of_nav) as max_nav,
        min(percentage_of_nav) as min_nav
      FROM fund_holdings;
    `);
    console.log('NUMERIC_STATS:', stats);

    // Check if any to_char output contains '#' (PostgreSQL overflow indicator)
    const [overflowCheck] = await prisma.$queryRawUnsafe(`
      SELECT count(*) as overflow_count
      FROM fund_holdings
      WHERE 
        to_char(coalesce(quantity, 0), 'FM99999999999990.0000') LIKE '%#%' OR
        to_char(market_value_in_inr, 'FM9999999999999990.00') LIKE '%#%' OR
        to_char(percentage_of_nav, 'FM990.000') LIKE '%#%';
    `);
    console.log('OVERFLOW_COUNT (should be 0):', overflowCheck.overflow_count);

    // Check created_at behavior and session timezone
    const [tzInfo] = await prisma.$queryRawUnsafe(`
      SELECT current_setting('TIMEZONE') as session_tz;
    `);
    console.log('SESSION_TIMEZONE:', tzInfo.session_tz);

    // Test hash with and without AT TIME ZONE 'UTC'
    const [hashWithUtc] = await prisma.$queryRawUnsafe(`
      SELECT encode(sha256(string_agg(
        id::text || '|' ||
        mutual_fund_id::text || '|' ||
        security_id::text || '|' ||
        to_char(portfolio_month, 'YYYY-MM-DD') || '|' ||
        coalesce(to_char(quantity, 'FM99999999999990.0000'), 'NULL') || '|' ||
        to_char(market_value_in_inr, 'FM9999999999999990.00') || '|' ||
        to_char(percentage_of_nav, 'FM990.000') || '|' ||
        to_char(created_at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.US"Z"'),
        E'\\n' ORDER BY id
      )::bytea), 'hex') as sha256_val
      FROM fund_holdings;
    `);
    console.log('HASH_WITH_UTC:', hashWithUtc.sha256_val);

    const [hashWithoutTz] = await prisma.$queryRawUnsafe(`
      SELECT encode(sha256(string_agg(
        id::text || '|' ||
        mutual_fund_id::text || '|' ||
        security_id::text || '|' ||
        to_char(portfolio_month, 'YYYY-MM-DD') || '|' ||
        coalesce(to_char(quantity, 'FM99999999999990.0000'), 'NULL') || '|' ||
        to_char(market_value_in_inr, 'FM9999999999999990.00') || '|' ||
        to_char(percentage_of_nav, 'FM990.000') || '|' ||
        to_char(created_at, 'YYYY-MM-DD"T"HH24:MI:SS.US'),
        E'\\n' ORDER BY id
      )::bytea), 'hex') as sha256_val
      FROM fund_holdings;
    `);
    console.log('HASH_WITHOUT_TZ:', hashWithoutTz.sha256_val);

  } finally {
    await prisma.$disconnect();
  }
}
verifyArea1();
