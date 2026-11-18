const path = require('path');
const { PrismaClient } = require(path.resolve(__dirname, '../backend/node_modules/@prisma/client'));

const prisma = new PrismaClient({
  datasources: { db: { url: 'postgresql://mf_app_user:mf_app_password_2026@localhost:5432/mf_tracker?schema=public' } }
});

async function checkSampleTimestamp() {
  try {
    const [row] = await prisma.$queryRawUnsafe(`
      SELECT 
        created_at,
        created_at::text as raw_text,
        to_char(created_at, 'YYYY-MM-DD"T"HH24:MI:SS.US') as plain_iso,
        to_char(created_at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.US"Z"') as utc_format,
        to_char(timezone('UTC', created_at), 'YYYY-MM-DD"T"HH24:MI:SS.US"Z"') as tz_utc_format
      FROM fund_holdings LIMIT 1;
    `);
    console.log('TIMESTAMP_FORMATS:', row);
  } finally {
    await prisma.$disconnect();
  }
}
checkSampleTimestamp();
