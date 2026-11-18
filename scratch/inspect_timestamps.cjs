const path = require('path');
const { PrismaClient } = require(path.resolve(__dirname, '../backend/node_modules/@prisma/client'));

const prisma = new PrismaClient({
  datasources: { db: { url: 'postgresql://mf_app_user:mf_app_password_2026@localhost:5432/mf_tracker?schema=public' } }
});

async function inspectTimestamps() {
  try {
    // 1. Inspect min, max, distinct batches of created_at
    const samples = await prisma.$queryRawUnsafe(`
      SELECT 
        created_at,
        created_at::text as raw_text,
        to_char(created_at, 'YYYY-MM-DD"T"HH24:MI:SS.US') as plain_iso,
        to_char(created_at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.US"Z"') as utc_shifted
      FROM fund_holdings
      ORDER BY id ASC
      LIMIT 5;
    `);
    console.log('SAMPLE_TIMESTAMPS_START:', samples);

    const latest = await prisma.$queryRawUnsafe(`
      SELECT 
        created_at,
        created_at::text as raw_text,
        to_char(created_at, 'YYYY-MM-DD"T"HH24:MI:SS.US') as plain_iso
      FROM fund_holdings
      ORDER BY id DESC
      LIMIT 5;
    `);
    console.log('SAMPLE_TIMESTAMPS_END:', latest);

    // 2. Test plain_iso hash across two different session timezones (e.g. Asia/Calcutta vs UTC vs America/New_York)
    // Query with Asia/Calcutta
    await prisma.$executeRawUnsafe("SET timezone = 'Asia/Calcutta';");
    const [hashCalcutta] = await prisma.$queryRawUnsafe(`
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
          to_char(created_at, 'YYYY-MM-DD"T"HH24:MI:SS.US'),
          E'\\n' ORDER BY id
        )::bytea), 'hex') as full_row_sha256
      FROM fund_holdings;
    `);
    console.log('HASH_CALCUTTA (plain_iso):', hashCalcutta);

    // Query with UTC
    await prisma.$executeRawUnsafe("SET timezone = 'UTC';");
    const [hashUtc] = await prisma.$queryRawUnsafe(`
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
          to_char(created_at, 'YYYY-MM-DD"T"HH24:MI:SS.US'),
          E'\\n' ORDER BY id
        )::bytea), 'hex') as full_row_sha256
      FROM fund_holdings;
    `);
    console.log('HASH_UTC (plain_iso):', hashUtc);

    // Query with America/New_York
    await prisma.$executeRawUnsafe("SET timezone = 'America/New_York';");
    const [hashNy] = await prisma.$queryRawUnsafe(`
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
          to_char(created_at, 'YYYY-MM-DD"T"HH24:MI:SS.US'),
          E'\\n' ORDER BY id
        )::bytea), 'hex') as full_row_sha256
      FROM fund_holdings;
    `);
    console.log('HASH_NEW_YORK (plain_iso):', hashNy);

    const identical = (hashCalcutta.full_row_sha256 === hashUtc.full_row_sha256) && (hashUtc.full_row_sha256 === hashNy.full_row_sha256);
    console.log('ARE_HASHES_IDENTICAL_ACROSS_TIMEZONES:', identical);

  } finally {
    await prisma.$disconnect();
  }
}
inspectTimestamps();
