const { PrismaClient } = require('../backend/node_modules/@prisma/client');
const prisma = new PrismaClient();

async function checkCrossScheme() {
  console.log('======================================================================');
  console.log('             VERIFY NO UNRELATED SCHEME HOLDINGS IMPORTED             ');
  console.log('======================================================================\n');

  // 1. Check portfolio month for newly verified schemes
  const monthDist = await prisma.$queryRaw`
    SELECT 
      fh.portfolio_month,
      COUNT(fh.id) as holdings_count,
      COUNT(DISTINCT fh.mutual_fund_id) as scheme_count
    FROM fund_holdings fh
    JOIN mutual_funds mf ON mf.id = fh.mutual_fund_id
    JOIN amcs a ON a.id = mf.amc_id
    WHERE a.code IN ('dsp-mf', 'quantum-mf', 'samco-mf', 'zerodha-case-mf', 'helios-mf')
    GROUP BY fh.portfolio_month;
  `;
  console.log('Portfolio Month distribution for 5 target AMCs:');
  console.table(monthDist);

  // 2. Check baseline holdings count
  const baselineHoldings = await prisma.$queryRaw`
    SELECT 
      a.code as amc_code,
      COUNT(fh.id) as holdings_count,
      COUNT(DISTINCT mf.id) as scheme_count
    FROM amcs a
    JOIN mutual_funds mf ON mf.amc_id = a.id
    JOIN fund_holdings fh ON fh.mutual_fund_id = mf.id
    WHERE a.code NOT IN ('dsp-mf', 'quantum-mf', 'samco-mf', 'zerodha-case-mf', 'helios-mf')
    GROUP BY a.code
    ORDER BY a.code;
  `;
  console.log('Baseline AMCs holdings count:');
  console.table(baselineHoldings);

  const baselineTotalHoldings = baselineHoldings.reduce((sum, r) => sum + Number(r.holdings_count), 0);
  const baselineTotalSchemes = baselineHoldings.reduce((sum, r) => sum + Number(r.scheme_count), 0);
  console.log(`Baseline Total Holdings: ${baselineTotalHoldings} (Expected: 94032)`);
  console.log(`Baseline Total Verified Schemes: ${baselineTotalSchemes} (Expected: 1536)`);

  // 3. Check for any cross-AMC leakage (e.g. quantum scheme pointing to dsp source or vice versa)
  const syncSourceCheck = await prisma.$queryRaw`
    SELECT 
      a.code as amc_code,
      bsl.source,
      COUNT(*) as cnt
    FROM batch_sync_logs bsl
    JOIN mutual_funds mf ON mf.id = bsl.mutual_fund_id
    JOIN amcs a ON a.id = mf.amc_id
    WHERE a.code IN ('dsp-mf', 'quantum-mf', 'samco-mf', 'zerodha-case-mf', 'helios-mf')
    GROUP BY a.code, bsl.source
    ORDER BY a.code, cnt DESC;
  `;
  console.log('\nBatchSyncLog sources matched to AMC code:');
  console.table(syncSourceCheck);
}

checkCrossScheme().catch(console.error).finally(() => prisma.$disconnect());
