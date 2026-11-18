const path = require('path');
const { PrismaClient } = require(path.resolve(__dirname, '../backend/node_modules/@prisma/client'));

async function verifySection2() {
  const prisma = new PrismaClient({
    datasources: { db: { url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker?schema=public' } }
  });

  try {
    console.log('=== SECTION 2: VERIFY ACTUAL RECORD COUNTS ===\n');

    // 1. AMC count
    const [amcRes] = await prisma.$queryRaw`SELECT COUNT(*) as count FROM amcs;`;
    const amcCount = Number(amcRes.count);

    // 2. Mutual fund scheme count
    const [fundRes] = await prisma.$queryRaw`SELECT COUNT(*) as count FROM mutual_funds;`;
    const fundCount = Number(fundRes.count);

    // 3. Unique scheme code count
    const [uniqCodeRes] = await prisma.$queryRaw`SELECT COUNT(DISTINCT scheme_code) as count FROM mutual_funds;`;
    const uniqCodeCount = Number(uniqCodeRes.count);

    // 4. Portfolio-verified scheme count
    const [verFundRes] = await prisma.$queryRaw`SELECT COUNT(*) as count FROM mutual_funds WHERE portfolio_status = 'PORTFOLIO_VERIFIED';`;
    const verFundCount = Number(verFundRes.count);

    // 5. Portfolio-unavailable scheme count
    const [unavailFundRes] = await prisma.$queryRaw`SELECT COUNT(*) as count FROM mutual_funds WHERE portfolio_status = 'PORTFOLIO_UNAVAILABLE';`;
    const unavailFundCount = Number(unavailFundRes.count);

    // 6. Securities count
    const [secRes] = await prisma.$queryRaw`SELECT COUNT(*) as count FROM securities;`;
    const secCount = Number(secRes.count);

    // 7. Fund holdings count
    const [holdingsRes] = await prisma.$queryRaw`SELECT COUNT(*) as count FROM fund_holdings;`;
    const holdingsCount = Number(holdingsRes.count);

    // 8. Batch sync log count
    const [logsRes] = await prisma.$queryRaw`SELECT COUNT(*) as count FROM batch_sync_logs;`;
    const logsCount = Number(logsRes.count);

    // 9. Duplicate scheme codes
    const dupCodes = await prisma.$queryRaw`
      SELECT scheme_code, COUNT(*) as cnt
      FROM mutual_funds
      GROUP BY scheme_code
      HAVING COUNT(*) > 1;
    `;
    const dupCodeCount = dupCodes.length;

    // 10. Duplicate (fund, security, month) holding tuples
    const dupHoldings = await prisma.$queryRaw`
      SELECT mutual_fund_id, security_id, portfolio_month, COUNT(*) as cnt
      FROM fund_holdings
      GROUP BY mutual_fund_id, security_id, portfolio_month
      HAVING COUNT(*) > 1;
    `;
    const dupHoldingsCount = dupHoldings.length;

    console.log(`- AMC Count:                             ${amcCount}`);
    console.log(`- Mutual Fund Scheme Count:              ${fundCount}`);
    console.log(`- Unique Scheme Code Count:              ${uniqCodeCount}`);
    console.log(`- Portfolio-Verified Scheme Count:       ${verFundCount}`);
    console.log(`- Portfolio-Unavailable Scheme Count:    ${unavailFundCount}`);
    console.log(`- Securities Count:                      ${secCount}`);
    console.log(`- Fund Holdings Count:                   ${holdingsCount}`);
    console.log(`- Batch Sync Log Count:                  ${logsCount}`);
    console.log(`- Duplicate Scheme Codes:                ${dupCodeCount}`);
    console.log(`- Duplicate (fund, sec, month) Tuples:   ${dupHoldingsCount}`);

  } catch (err) {
    console.error('Error:', err);
  } finally {
    await prisma.$disconnect();
  }
}

verifySection2();
