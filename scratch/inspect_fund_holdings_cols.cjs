const path = require('path');
const { PrismaClient } = require(path.resolve(__dirname, '../backend/node_modules/@prisma/client'));

const prisma = new PrismaClient({
  datasources: {
    db: { url: 'postgresql://mf_app_user:mf_app_password_2026@localhost:5432/mf_tracker?schema=public' }
  }
});

async function inspectColumns() {
  try {
    const cols = await prisma.$queryRawUnsafe(`
      SELECT column_name, data_type, is_nullable, column_default, character_maximum_length, numeric_precision, numeric_scale
      FROM information_schema.columns
      WHERE table_schema = 'public' AND table_name = 'fund_holdings'
      ORDER BY ordinal_position;
    `);
    console.log('FUND_HOLDINGS_COLUMNS:', JSON.stringify(cols, null, 2));

    const [sample] = await prisma.$queryRawUnsafe(`
      SELECT * FROM fund_holdings LIMIT 1;
    `);
    console.log('SAMPLE_ROW:', JSON.stringify(sample, null, 2));
  } finally {
    await prisma.$disconnect();
  }
}
inspectColumns();
