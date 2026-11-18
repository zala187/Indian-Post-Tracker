const path = require('path');
const dotenv = require(path.resolve(__dirname, '../backend/node_modules/dotenv'));
dotenv.config({ path: path.resolve(__dirname, '../backend/.env') });
const { PrismaClient } = require(path.resolve(__dirname, '../backend/node_modules/@prisma/client'));

const prisma = new PrismaClient();

async function main() {
  try {
    const cashSecurities = await prisma.$queryRawUnsafe(`
      SELECT id, isin, name, asset_type, sector 
      FROM securities 
      WHERE asset_type = 'CASH_EQUIVALENT' OR isin LIKE 'CASH%' OR isin LIKE 'SYN-%' OR isin LIKE 'TREPS%' OR isin LIKE 'REVREPO%'
      ORDER BY id
      LIMIT 25
    `);
    console.log('EXISTING_CASH_SECURITIES:', JSON.stringify(cashSecurities, null, 2));

  } catch (err) {
    console.error('ERROR:', err);
  } finally {
    await prisma.$disconnect();
  }
}

main();
