const path = require('path');
const backendDir = 'C:\\Users\\zalam\\OneDrive\\Documents\\Anti\\Indian-Post-Tracker\\backend';
require(path.join(backendDir, 'node_modules/dotenv')).config({ path: path.join(backendDir, '.env') });
const { PrismaClient } = require(path.join(backendDir, 'node_modules/@prisma/client'));
const prisma = new PrismaClient();

async function main() {
  console.log('--- VERIFYING PRE-UPDATE SELECT QUERY ---');
  const preSelect = await prisma.$queryRaw`
    SELECT 
        id,
        amc_id,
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
  console.log(`Pre-update SELECT returned ${preSelect.length} rows (expected 22).`);

  console.log('\n--- VERIFYING POST-UPDATE SELECT QUERY SYNTAX ---');
  const postSelect = await prisma.$queryRaw`
    SELECT 
        id,
        amc_id,
        scheme_code,
        scheme_name,
        category,
        plan_type,
        option_type,
        benchmark AS verified_benchmark,
        updated_at
    FROM mutual_funds
    WHERE scheme_code IN (
        '131301', '131304', '131303', '131302', '131297', '131298', '131299', '131300',
        '119226', '119222', '119224', '119223', '101306', '101304', '101305', '101303',
        '135807', '135808', '135809', '135810', '135811', '135812'
    )
    ORDER BY scheme_code;
  `;
  console.log(`Post-update SELECT syntax verified; returned ${postSelect.length} rows.`);

  console.log('\n--- VERIFYING EXPLAIN PLANS FOR ALL 3 UPDATES ---');
  const exp1 = await prisma.$queryRaw`
    EXPLAIN UPDATE mutual_funds
    SET benchmark = 'CRISIL 10 Yr Gilt Index',
        updated_at = NOW()
    WHERE scheme_code IN ('131301', '131304', '131303', '131302', '131297', '131298', '131299', '131300')
      AND amc_id = (SELECT id FROM amcs WHERE code = 'dsp-mf')
      AND benchmark = 'CRISIL Dynamic Gilt Index';
  `;
  console.log('Update 1 EXPLAIN plan verified:');
  console.log(exp1.map(r => r['QUERY PLAN']).join('\n'));

  const exp2 = await prisma.$queryRaw`
    EXPLAIN UPDATE mutual_funds
    SET benchmark = 'CRISIL Short Duration Debt A-II Index',
        updated_at = NOW()
    WHERE scheme_code IN ('119226', '119222', '119224', '119223', '101306', '101304', '101305', '101303')
      AND amc_id = (SELECT id FROM amcs WHERE code = 'dsp-mf')
      AND benchmark = 'CRISIL Ultra Short Duration Debt A-I Index';
  `;
  console.log('\nUpdate 2 EXPLAIN plan verified:');
  console.log(exp2.map(r => r['QUERY PLAN']).join('\n'));

  const exp3 = await prisma.$queryRaw`
    EXPLAIN UPDATE mutual_funds
    SET benchmark = 'BSE HEALTHCARE',
        updated_at = NOW()
    WHERE scheme_code IN ('135807', '135808', '135809', '135810', '135811', '135812')
      AND amc_id = (SELECT id FROM amcs WHERE code = 'tata-mf')
      AND benchmark = 'Nifty Pharma';
  `;
  console.log('\nUpdate 3 EXPLAIN plan verified:');
  console.log(exp3.map(r => r['QUERY PLAN']).join('\n'));

  console.log('\n--- VERIFYING DATABASE BASELINE (ZERO WRITES) ---');
  const mfCount = await prisma.mutualFund.count();
  const holdCount = await prisma.fundHolding.count();
  const secCount = await prisma.security.count();
  const bmCount = await prisma.mutualFund.count({ where: { benchmark: { not: null } } });
  console.log(`Mutual Funds: ${mfCount} (expected 14430)`);
  console.log(`Fund Holdings: ${holdCount} (expected 105294)`);
  console.log(`Securities: ${secCount} (expected 3676)`);
  console.log(`Funds with Benchmark NOT NULL: ${bmCount} (expected 1763)`);

  await prisma.$disconnect();
}

main().catch(err => {
  console.error('Validation script error:', err);
  process.exit(1);
});
