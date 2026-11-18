const { PrismaClient } = require('@prisma/client');
const fs = require('fs');
const path = require('path');

const prisma = new PrismaClient();

async function runInventory() {
  console.log('--- EXECUTING INVENTORY QUERIES ON MF_TRACKER_V2 ---');

  // 1. Database name
  const dbNameRes = await prisma.$queryRawUnsafe(`SELECT current_database();`);
  const dbName = dbNameRes[0].current_database;
  console.log('Database Name:', dbName);

  // 2. Total funds
  const totalFundsRes = await prisma.$queryRawUnsafe(`SELECT COUNT(*)::int AS count FROM mutual_funds;`);
  const totalFunds = totalFundsRes[0].count;
  console.log('Total Funds:', totalFunds);

  // 3. Total AMCs
  const totalAmcsRes = await prisma.$queryRawUnsafe(`SELECT COUNT(*)::int AS count FROM amcs;`);
  const totalAmcs = totalAmcsRes[0].count;
  console.log('Total AMCs:', totalAmcs);

  // 4. AMC-wise fund count
  const amcWiseRes = await prisma.$queryRawUnsafe(`
    SELECT 
      a.id AS amc_id, 
      a.code AS amc_code, 
      a.name AS amc_name, 
      COUNT(m.id)::int AS fund_count,
      COUNT(CASE WHEN m.portfolio_status = 'PORTFOLIO_VERIFIED' THEN 1 END)::int AS verified_count,
      COUNT(CASE WHEN m.portfolio_status != 'PORTFOLIO_VERIFIED' THEN 1 END)::int AS unverified_count
    FROM amcs a
    LEFT JOIN mutual_funds m ON a.id = m.amc_id
    GROUP BY a.id, a.code, a.name
    ORDER BY fund_count DESC, a.name ASC;
  `);

  // Verify sum of AMC-wise counts
  const sumAmcFunds = amcWiseRes.reduce((acc, row) => acc + row.fund_count, 0);
  console.log('Sum of AMC-wise fund counts:', sumAmcFunds, 'Matches total:', sumAmcFunds === totalFunds);

  // 5. Portfolio status breakdown
  const portfolioStatusRes = await prisma.$queryRawUnsafe(`
    SELECT portfolio_status, COUNT(*)::int AS count 
    FROM mutual_funds 
    GROUP BY portfolio_status 
    ORDER BY count DESC;
  `);
  console.log('Portfolio status breakdown:', portfolioStatusRes);

  // Distinct funds with actual holdings in fund_holdings table
  const distinctHoldingFundsRes = await prisma.$queryRawUnsafe(`
    SELECT COUNT(DISTINCT mutual_fund_id)::int AS count FROM fund_holdings;
  `);
  const distinctHoldingFunds = distinctHoldingFundsRes[0].count;
  console.log('Funds with records in fund_holdings table:', distinctHoldingFunds);

  // Total records in fund_holdings table
  const totalHoldingsRecordsRes = await prisma.$queryRawUnsafe(`
    SELECT COUNT(*)::int AS count FROM fund_holdings;
  `);
  const totalHoldingsRecords = totalHoldingsRecordsRes[0].count;
  console.log('Total rows in fund_holdings table:', totalHoldingsRecords);

  // 6. AUM availability
  const aumRes = await prisma.$queryRawUnsafe(`
    SELECT 
      COUNT(CASE WHEN aum_crores IS NOT NULL THEN 1 END)::int AS aum_available,
      COUNT(CASE WHEN aum_crores IS NULL THEN 1 END)::int AS aum_missing
    FROM mutual_funds;
  `);
  console.log('AUM Availability:', aumRes[0]);

  // 7. TER (expense ratio) availability
  const terRes = await prisma.$queryRawUnsafe(`
    SELECT 
      COUNT(CASE WHEN expense_ratio IS NOT NULL THEN 1 END)::int AS ter_available,
      COUNT(CASE WHEN expense_ratio IS NULL THEN 1 END)::int AS ter_missing
    FROM mutual_funds;
  `);
  console.log('TER Availability:', terRes[0]);

  // 8. Latest NAV availability
  const navRes = await prisma.$queryRawUnsafe(`
    SELECT 
      COUNT(CASE WHEN latest_nav IS NOT NULL THEN 1 END)::int AS nav_available,
      COUNT(CASE WHEN latest_nav IS NULL THEN 1 END)::int AS nav_missing
    FROM mutual_funds;
  `);
  console.log('NAV Availability:', navRes[0]);

  // 9. Scheme status (amfi_status, plan_type, option_type)
  const amfiStatusRes = await prisma.$queryRawUnsafe(`
    SELECT amfi_status, COUNT(*)::int AS count 
    FROM mutual_funds 
    GROUP BY amfi_status 
    ORDER BY count DESC;
  `);
  console.log('AMFI Status Breakdown:', amfiStatusRes);

  const planTypeRes = await prisma.$queryRawUnsafe(`
    SELECT plan_type, COUNT(*)::int AS count 
    FROM mutual_funds 
    GROUP BY plan_type 
    ORDER BY count DESC;
  `);
  console.log('Plan Type Breakdown:', planTypeRes);

  const optionTypeRes = await prisma.$queryRawUnsafe(`
    SELECT option_type, COUNT(*)::int AS count 
    FROM mutual_funds 
    GROUP BY option_type 
    ORDER BY count DESC;
  `);
  console.log('Option Type Breakdown:', optionTypeRes);

  return {
    dbName,
    totalFunds,
    totalAmcs,
    amcWiseRes,
    sumAmcFunds,
    portfolioStatusRes,
    distinctHoldingFunds,
    totalHoldingsRecords,
    aumRes: aumRes[0],
    terRes: terRes[0],
    navRes: navRes[0],
    amfiStatusRes,
    planTypeRes,
    optionTypeRes
  };
}

runInventory()
  .then((data) => {
    console.log('\n--- SUCCESS: DATA FETCHED ---');
    console.log(`AMCs Count: ${data.amcWiseRes.length}`);
  })
  .catch(console.error)
  .finally(() => prisma.$disconnect());
