const path = require('path');
const backendDir = 'C:\\Users\\zalam\\OneDrive\\Documents\\Anti\\Indian-Post-Tracker\\backend';
require(path.join(backendDir, 'node_modules/dotenv')).config({ path: path.join(backendDir, '.env') });
const { PrismaClient } = require(path.join(backendDir, 'node_modules/@prisma/client'));
const prisma = new PrismaClient();

async function main() {
  const amcRows = await prisma.$queryRaw`
    SELECT id, code, name 
    FROM amcs 
    WHERE code IN ('dsp-mf', 'tata-mf')
    ORDER BY id;
  `;
  console.log('AMC verification from PostgreSQL amcs table:');
  console.table(amcRows);

  // Cross-check mutual_funds schemes with amc_id
  const dspCheck = await prisma.$queryRaw`
    SELECT COUNT(*)::int as count 
    FROM mutual_funds 
    WHERE scheme_code IN ('131301', '131304', '131303', '131302', '131297', '131298', '131299', '131300',
                          '119226', '119222', '119224', '119223', '101306', '101304', '101305', '101303')
      AND amc_id = 12;
  `;
  console.log('DSP 16 candidate schemes matching amc_id = 12:', dspCheck[0].count);

  const tataCheck = await prisma.$queryRaw`
    SELECT COUNT(*)::int as count 
    FROM mutual_funds 
    WHERE scheme_code IN ('135807', '135808', '135809', '135810', '135811', '135812')
      AND amc_id = 16;
  `;
  console.log('Tata 6 candidate schemes matching amc_id = 16:', tataCheck[0].count);

  await prisma.$disconnect();
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
