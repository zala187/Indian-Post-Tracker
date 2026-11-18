const { PrismaClient } = require('../backend/node_modules/@prisma/client');
const prisma = new PrismaClient();

async function sqlAudit() {
  console.log('======================================================================');
  console.log('              SECTION 3: READ-ONLY SQL DATABASE AUDIT                 ');
  console.log('======================================================================\n');

  // Query 1: Total portfolio-verified schemes
  const q1 = await prisma.$queryRaw`
    SELECT COUNT(*) as count 
    FROM "mutual_funds" 
    WHERE "portfolio_status" = 'PORTFOLIO_VERIFIED';
  `;
  console.log(`1. Total portfolio-verified schemes: ${q1[0].count}`);

  // Query 2: Total holdings
  const q2 = await prisma.$queryRaw`
    SELECT COUNT(*) as count 
    FROM "fund_holdings";
  `;
  console.log(`2. Total holdings: ${q2[0].count}`);

  // Query 3: Unique securities
  const q3 = await prisma.$queryRaw`
    SELECT COUNT(DISTINCT "isin") as isin_count, COUNT(*) as row_count 
    FROM "securities";
  `;
  console.log(`3. Unique securities: ${q3[0].isin_count} (rows: ${q3[0].row_count})`);

  // Query 4: Total verified AMCs
  const q4 = await prisma.$queryRaw`
    SELECT COUNT(DISTINCT a.id) as count
    FROM "amcs" a
    JOIN "mutual_funds" mf ON mf.amc_id = a.id
    JOIN "fund_holdings" fh ON fh.mutual_fund_id = mf.id;
  `;
  console.log(`4. Total verified AMCs: ${q4[0].count}`);

  // Query 5: Duplicate holding tuples
  const q5 = await prisma.$queryRaw`
    SELECT mutual_fund_id, security_id, COUNT(*) as cnt
    FROM fund_holdings
    GROUP BY mutual_fund_id, security_id
    HAVING COUNT(*) > 1;
  `;
  console.log(`5. Duplicate holding (fundId, securityId) tuples: ${q5.length}`);

  // Query 6: Invalid ISINs
  const q6 = await prisma.$queryRaw`
    SELECT isin, name, asset_type
    FROM securities
    WHERE isin !~ '^[A-Z]{2}[A-Z0-9]{9}[0-9]$'
      AND isin !~ '^SYN-[A-Z0-9]+-[A-Z0-9]+$'
      AND isin !~ '^SYN-[A-Z0-9]+$';
  `;
  console.log(`6. Invalid / Malformed ISINs: ${q6.length}`);
  if (q6.length > 0) {
    console.log('Sample invalid ISINs:', q6.slice(0, 5));
  }

  // Query 7: Newly imported schemes and holdings per AMC
  const q7 = await prisma.$queryRaw`
    SELECT 
      a.code as amc_code,
      a.name as amc_name,
      COUNT(DISTINCT mf.id) as verified_schemes,
      COUNT(fh.id) as total_holdings,
      COUNT(DISTINCT fh.security_id) as distinct_securities
    FROM amcs a
    JOIN mutual_funds mf ON mf.amc_id = a.id
    JOIN fund_holdings fh ON fh.mutual_fund_id = mf.id
    WHERE a.code IN ('dsp-mf', 'quantum-mf', 'samco-mf', 'zerodha-case-mf', 'helios-mf')
    GROUP BY a.code, a.name
    ORDER BY verified_schemes DESC;
  `;
  console.log('\n7. Newly imported schemes and holdings per AMC:');
  console.table(q7);

  // Query 8: Failed, skipped and unmatched schemes
  const q8 = await prisma.$queryRaw`
    SELECT 
      mf.scheme_code,
      mf.scheme_name,
      a.code as amc_code,
      bsl.status,
      bsl.error_message,
      bsl.source
    FROM batch_sync_logs bsl
    JOIN mutual_funds mf ON mf.id = bsl.mutual_fund_id
    JOIN amcs a ON a.id = mf.amc_id
    WHERE a.code IN ('dsp-mf', 'quantum-mf', 'samco-mf', 'zerodha-case-mf', 'helios-mf')
      AND bsl.status != 'SUCCESS';
  `;
  console.log(`8. Failed / Skipped sync logs for the 5 target AMCs: ${q8.length}`);
  if (q8.length > 0) {
    console.table(q8);
  }

  // Also count unverified schemes per AMC for the 5 target AMCs
  const q8b = await prisma.$queryRaw`
    SELECT 
      a.code as amc_code,
      COUNT(CASE WHEN mf.portfolio_status = 'PORTFOLIO_VERIFIED' THEN 1 END) as verified_count,
      COUNT(CASE WHEN mf.portfolio_status != 'PORTFOLIO_VERIFIED' THEN 1 END) as unverified_count,
      COUNT(*) as total_db_funds
    FROM amcs a
    JOIN mutual_funds mf ON mf.amc_id = a.id
    WHERE a.code IN ('dsp-mf', 'quantum-mf', 'samco-mf', 'zerodha-case-mf', 'helios-mf')
    GROUP BY a.code
    ORDER BY a.code;
  `;
  console.log('Scheme coverage summary for 5 AMCs:');
  console.table(q8b);
}

sqlAudit().catch(console.error).finally(() => prisma.$disconnect());
