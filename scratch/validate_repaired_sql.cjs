const path = require('path');
const backendDir = 'C:\\Users\\zalam\\OneDrive\\Documents\\Anti\\Indian-Post-Tracker\\backend';
require(path.join(backendDir, 'node_modules/dotenv')).config({ path: path.join(backendDir, '.env') });
const { PrismaClient } = require(path.join(backendDir, 'node_modules/@prisma/client'));
const prisma = new PrismaClient();

async function main() {
  console.log('--- TESTING REPAIRED SELECT QUERIES ---');
  const preSelect = await prisma.$queryRaw`
    SELECT 
        id,
        scheme_code,
        scheme_name,
        category,
        plan_type,
        option_type,
        benchmark AS current_benchmark
    FROM mutual_funds
    WHERE scheme_code IN (
        '131301', '131304', '131303', '131302', '131297', '131298', '131299', '131300',
        '119226', '119222', '119224', '119223', '101306', '101304', '101305', '101303',
        '135807', '135808', '135809', '135810', '135811', '135812'
    )
    ORDER BY scheme_code;
  `;
  console.log(`Pre-select returned ${preSelect.length} records (expected 22).`);

  console.log('\n--- TESTING EXPLAIN ON ALL THREE REPAIRED UPDATES ---');
  // EXPLAIN 1
  const explain1 = await prisma.$queryRaw`
    EXPLAIN UPDATE mutual_funds
    SET benchmark = 'CRISIL 10 Yr Gilt Index',
        updated_at = NOW()
    WHERE scheme_code IN ('131301', '131304', '131303', '131302', '131297', '131298', '131299', '131300')
      AND amc_id = (SELECT id FROM amcs WHERE code = 'dsp-mf')
      AND benchmark = 'CRISIL Dynamic Gilt Index';
  `;
  console.log('Update 1 EXPLAIN plan:', explain1);

  // EXPLAIN 2
  const explain2 = await prisma.$queryRaw`
    EXPLAIN UPDATE mutual_funds
    SET benchmark = 'CRISIL Short Duration Debt A-II Index',
        updated_at = NOW()
    WHERE scheme_code IN ('119226', '119222', '119224', '119223', '101306', '101304', '101305', '101303')
      AND amc_id = (SELECT id FROM amcs WHERE code = 'dsp-mf')
      AND benchmark = 'CRISIL Ultra Short Duration Debt A-I Index';
  `;
  console.log('Update 2 EXPLAIN plan:', explain2);

  // EXPLAIN 3
  const explain3 = await prisma.$queryRaw`
    EXPLAIN UPDATE mutual_funds
    SET benchmark = 'BSE HEALTHCARE',
        updated_at = NOW()
    WHERE scheme_code IN ('135807', '135808', '135809', '135810', '135811', '135812')
      AND amc_id = (SELECT id FROM amcs WHERE code = 'tata-mf')
      AND benchmark = 'Nifty Pharma';
  `;
  console.log('Update 3 EXPLAIN plan:', explain3);

  console.log('\nALL QUERIES COMPILED SUCCESSFULLY AND SYNTAX IS 100% VALID IN POSTGRESQL 18.6!');

  await prisma.$disconnect();
}

main().catch(err => {
  console.error('Validation failed:', err);
  process.exit(1);
});
