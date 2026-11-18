/**
 * TASK 24H: ISOLATED TRANSACTION ROLLBACK SAFETY TEST
 * 
 * Target Database: mf_tracker_test (disposable test database ONLY)
 * Production Database: mf_tracker_v2 is NEVER modified.
 */

const { PrismaClient } = require('@prisma/client');

// Dedicated client for TEST database
const prismaTest = new PrismaClient({
  datasources: { db: { url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker_test?schema=public' } }
});

// Read-only client for PROD database to verify zero-impact
const prismaProd = new PrismaClient({
  datasources: { db: { url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker_v2?schema=public' } }
});

async function runIsolatedRollbackTest() {
  console.log('================================================================================');
  console.log('TASK 24H: ISOLATED TRANSACTION ROLLBACK SAFETY TEST');
  console.log('Target Database: mf_tracker_test (Isolated Disposable Test DB)');
  console.log('Production Guard: mf_tracker_v2 STRICTLY UNTOUCHED');
  console.log('================================================================================\n');

  // 1. Initial State in Test DB
  const testSecuritiesCount = await prismaTest.$queryRawUnsafe('SELECT COUNT(*)::int as count FROM securities;');
  const testHoldingsCount = await prismaTest.$queryRawUnsafe('SELECT COUNT(*)::int as count FROM fund_holdings;');
  const testFundsCount = await prismaTest.$queryRawUnsafe('SELECT COUNT(*)::int as count FROM mutual_funds;');

  const secBefore = testSecuritiesCount[0].count;
  const hldBefore = testHoldingsCount[0].count;
  const fndBefore = testFundsCount[0].count;

  console.log('Pre-Test mf_tracker_test Baseline:');
  console.log(`- mutual_funds:   ${fndBefore}`);
  console.log(`- securities:     ${secBefore}`);
  console.log(`- fund_holdings:  ${hldBefore}\n`);

  // 2. Production Baseline Verification
  const prodFunds = await prismaProd.$queryRawUnsafe('SELECT COUNT(*)::int as count FROM mutual_funds;');
  const prodVerified = await prismaProd.$queryRawUnsafe("SELECT COUNT(*)::int as count FROM mutual_funds WHERE portfolio_status = 'PORTFOLIO_VERIFIED';");
  const prodHoldings = await prismaProd.$queryRawUnsafe('SELECT COUNT(*)::int as count FROM fund_holdings;');

  console.log('Pre-Test Production mf_tracker_v2 Baseline:');
  console.log(`- Total Schemes:    ${prodFunds[0].count} (Target: 14,430)`);
  console.log(`- Verified Schemes: ${prodVerified[0].count} (Target: 30)`);
  console.log(`- Total Holdings:   ${prodHoldings[0].count} (Target: 2,109)\n`);

  // Find an existing AMC in test db
  const amcRes = await prismaTest.$queryRawUnsafe('SELECT id FROM amcs LIMIT 1;');
  const amcId = amcRes[0].id;

  const testSchemeCode = 'TEST_ROLLBACK_999999';
  const testIsin1 = 'INTEST000001';
  const testIsin2 = 'INTEST000002';

  let transactionErrorCaught = false;
  let caughtErrorMessage = '';
  let stagedFundId = null;
  let stagedSec1Id = null;
  let stagedSec2Id = null;

  console.log('Initiating Master Prisma Transaction on mf_tracker_test...');
  try {
    await prismaTest.$transaction(async (tx) => {
      // Step A: Insert Scheme
      console.log('  [tx] Staging mock scheme in mutual_funds...');
      const fndInsert = await tx.$queryRawUnsafe(`
        INSERT INTO mutual_funds (amc_id, scheme_code, scheme_name, category, plan_type, option_type, created_at, updated_at)
        VALUES ($1, $2, $3, $4, $5, $6, NOW(), NOW())
        RETURNING id;
      `, amcId, testSchemeCode, 'TEST ROLLBACK SCHEME DIRECT GROWTH', 'Flexi Cap', 'Direct', 'Growth');
      stagedFundId = fndInsert[0].id;
      console.log(`  [tx] Staged scheme with generated ID: ${stagedFundId}`);

      // Step B: Insert Securities
      console.log('  [tx] Staging 2 mock securities in securities table...');
      const sec1Insert = await tx.$queryRawUnsafe(`
        INSERT INTO securities (isin, name, asset_type, sector, created_at, updated_at)
        VALUES ($1, $2, $3, $4, NOW(), NOW())
        RETURNING id;
      `, testIsin1, 'TEST ROLLBACK EQUITY SECURITY 1', 'EQUITY', 'Financial Services');
      stagedSec1Id = sec1Insert[0].id;

      const sec2Insert = await tx.$queryRawUnsafe(`
        INSERT INTO securities (isin, name, asset_type, sector, created_at, updated_at)
        VALUES ($1, $2, $3, $4, NOW(), NOW())
        RETURNING id;
      `, testIsin2, 'TEST ROLLBACK DEBT SECURITY 2', 'DEBT', 'Sovereign');
      stagedSec2Id = sec2Insert[0].id;
      console.log(`  [tx] Staged securities with IDs: ${stagedSec1Id}, ${stagedSec2Id}`);

      // Step C: Insert Holdings linking scheme and securities
      console.log('  [tx] Staging 2 relational holdings in fund_holdings table...');
      await tx.$executeRawUnsafe(`
        INSERT INTO fund_holdings (mutual_fund_id, security_id, holding_date, weight_percentage, market_value_in_inr, created_at)
        VALUES ($1, $2, '2026-09-30', 45.5, 45500000.0, NOW()),
               ($1, $3, '2026-09-30', 54.5, 54500000.0, NOW());
      `, stagedFundId, stagedSec1Id, stagedSec2Id);
      console.log('  [tx] Staged relational holdings successfully.');

      // Step D: Verify staged entities visible within active transaction
      const inTxCheck = await tx.$queryRawUnsafe(`
        SELECT COUNT(*)::int as count FROM fund_holdings WHERE mutual_fund_id = $1;
      `, stagedFundId);
      console.log(`  [tx] Verified holdings count visible inside uncommitted tx: ${inTxCheck[0].count}`);

      // Step E: FAILURE INJECTION POINT
      console.log('\n  >>> [FAILURE INJECTION POINT] <<<');
      console.log('  Simulating fatal unhandled exception right before transaction commit...');
      throw new Error('SIMULATED_FATAL_PARSER_DISCREPANCY_IN_BATCH');
    }, {
      timeout: 15000
    });
  } catch (err) {
    transactionErrorCaught = true;
    caughtErrorMessage = err.message;
    console.log(`\nTransaction caught error as expected: "${err.message}"\n`);
  }

  // 4. Verify Rollback in Test DB
  const testSecAfterRes = await prismaTest.$queryRawUnsafe('SELECT COUNT(*)::int as count FROM securities;');
  const testHldAfterRes = await prismaTest.$queryRawUnsafe('SELECT COUNT(*)::int as count FROM fund_holdings;');
  const testFndAfterRes = await prismaTest.$queryRawUnsafe('SELECT COUNT(*)::int as count FROM mutual_funds;');

  const secAfter = testSecAfterRes[0].count;
  const hldAfter = testHldAfterRes[0].count;
  const fndAfter = testFndAfterRes[0].count;

  // Check specific rows
  const leakedFund = await prismaTest.$queryRawUnsafe('SELECT id FROM mutual_funds WHERE scheme_code = $1;', testSchemeCode);
  const leakedSec1 = await prismaTest.$queryRawUnsafe('SELECT id FROM securities WHERE isin = $1;', testIsin1);
  const leakedSec2 = await prismaTest.$queryRawUnsafe('SELECT id FROM securities WHERE isin = $1;', testIsin2);

  console.log('Post-Rollback mf_tracker_test Verification:');
  console.log(`- mutual_funds:  Before=${fndBefore}, After=${fndAfter} -> Net Change: ${fndAfter - fndBefore}`);
  console.log(`- securities:    Before=${secBefore}, After=${secAfter} -> Net Change: ${secAfter - secBefore}`);
  console.log(`- fund_holdings: Before=${hldBefore}, After=${hldAfter} -> Net Change: ${hldAfter - hldBefore}`);
  console.log(`- Staged Scheme (${testSchemeCode}) Persisted:     ${leakedFund.length > 0 ? 'LEAKED' : 'CLEAN (0 rows found)'}`);
  console.log(`- Staged Security 1 (${testIsin1}) Persisted:    ${leakedSec1.length > 0 ? 'LEAKED' : 'CLEAN (0 rows found)'}`);
  console.log(`- Staged Security 2 (${testIsin2}) Persisted:    ${leakedSec2.length > 0 ? 'LEAKED' : 'CLEAN (0 rows found)'}\n`);

  // 5. Verify Production Database is 100% Untouched
  const prodFundsAfter = await prismaProd.$queryRawUnsafe('SELECT COUNT(*)::int as count FROM mutual_funds;');
  const prodVerifiedAfter = await prismaProd.$queryRawUnsafe("SELECT COUNT(*)::int as count FROM mutual_funds WHERE portfolio_status = 'PORTFOLIO_VERIFIED';");
  const prodHoldingsAfter = await prismaProd.$queryRawUnsafe('SELECT COUNT(*)::int as count FROM fund_holdings;');

  console.log('Production mf_tracker_v2 Integrity Verification:');
  console.log(`- Total Schemes:    ${prodFundsAfter[0].count} (Unchanged: ${prodFundsAfter[0].count === 14430})`);
  console.log(`- Verified Schemes: ${prodVerifiedAfter[0].count} (Unchanged: ${prodVerifiedAfter[0].count === 30})`);
  console.log(`- Total Holdings:   ${prodHoldingsAfter[0].count} (Unchanged: ${prodHoldingsAfter[0].count === 2109})\n`);

  const testPassed = transactionErrorCaught &&
    fndAfter === fndBefore &&
    secAfter === secBefore &&
    hldAfter === hldBefore &&
    leakedFund.length === 0 &&
    leakedSec1.length === 0 &&
    leakedSec2.length === 0 &&
    prodFundsAfter[0].count === 14430 &&
    prodVerifiedAfter[0].count === 30 &&
    prodHoldingsAfter[0].count === 2109;

  console.log('================================================================================');
  console.log(`ISOLATED ROLLBACK TEST VERDICT: ${testPassed ? 'PASSED (100% ATOMIC ROLLBACK CONFIRMED)' : 'FAILED'}`);
  console.log('================================================================================');

  await prismaTest.$disconnect();
  await prismaProd.$disconnect();

  return {
    testPassed,
    transactionErrorCaught,
    caughtErrorMessage,
    countsBefore: { funds: fndBefore, securities: secBefore, holdings: hldBefore },
    countsAfter: { funds: fndAfter, securities: secAfter, holdings: hldAfter },
    prodUntouched: prodFundsAfter[0].count === 14430 && prodVerifiedAfter[0].count === 30 && prodHoldingsAfter[0].count === 2109
  };
}

runIsolatedRollbackTest()
  .then(res => {
    if (!res.testPassed) process.exit(1);
  })
  .catch(err => {
    console.error('Test script crashed:', err);
    process.exit(1);
  });
