const { PrismaClient } = require('../backend/node_modules/@prisma/client');
const prisma = new PrismaClient();

async function runPureSqlAudit() {
  console.log('======================================================================');
  console.log('         TASK 25B - SECTION 4: EXECUTABLE RAW SQL AUDIT               ');
  console.log('======================================================================\n');

  // Query 1: Total holdings count
  const q1 = await prisma.$queryRaw`
    SELECT COUNT(*)::int AS total_holdings FROM fund_holdings;
  `;
  console.log('Query 1: SELECT COUNT(*)::int AS total_holdings FROM fund_holdings;');
  console.table(q1);

  // Query 2: Total securities count
  const q2 = await prisma.$queryRaw`
    SELECT COUNT(*)::int AS total_securities FROM securities;
  `;
  console.log('Query 2: SELECT COUNT(*)::int AS total_securities FROM securities;');
  console.table(q2);

  // Query 3: Total mutual funds count
  const q3 = await prisma.$queryRaw`
    SELECT COUNT(*)::int AS total_funds FROM mutual_funds;
  `;
  console.log('Query 3: SELECT COUNT(*)::int AS total_funds FROM mutual_funds;');
  console.table(q3);

  // Query 4: Portfolio-verified funds count
  const q4 = await prisma.$queryRaw`
    SELECT COUNT(*)::int AS verified_funds 
    FROM mutual_funds 
    WHERE portfolio_status = 'PORTFOLIO_VERIFIED';
  `;
  console.log("Query 4: SELECT COUNT(*)::int AS verified_funds FROM mutual_funds WHERE portfolio_status = 'PORTFOLIO_VERIFIED';");
  console.table(q4);

  // Query 5: 431 benchmark additions broken down by AMC
  const q5 = await prisma.$queryRaw`
    SELECT 
      a.code AS amc_code,
      a.name AS amc_name,
      COUNT(mf.benchmark)::int AS benchmark_count
    FROM mutual_funds mf
    JOIN amcs a ON a.id = mf.amc_id
    WHERE a.code IN ('tata-mf', 'dsp-mf', 'quantum-mf')
       OR (a.code = 'sbi-mf' AND mf.scheme_code IN ('119585', '103616', '103504', '119720', '101530', '103024', '119834', '102765', '102756'))
    GROUP BY a.code, a.name
    ORDER BY benchmark_count DESC;
  `;
  console.log('\nQuery 5: Benchmark additions across Tata (217), DSP (161), Quantum (44), SBI companions (9):');
  console.table(q5);

  // Query 6: 65 manager and exit load additions by AMC
  const q6 = await prisma.$queryRaw`
    SELECT 
      a.code AS amc_code,
      COUNT(mf.fund_manager)::int AS manager_count,
      COUNT(mf.exit_load)::int AS exit_load_count
    FROM mutual_funds mf
    JOIN amcs a ON a.id = mf.amc_id
    WHERE mf.scheme_code IN (
      '141807', '141810', '141862', '140814', '140809', '140811', '119134', '116547', '140812', '116548', '140813', '140810',
      '105758', '118988', '105757', '102000', '119017', '102001', '145551', '118666', '100376', '100375', '106260', '100377', '118665',
      '118775', '113177', '113178', '113179', '118777', '118652', '101163', '106252', '106253', '101162', '101161', '118651',
      '118758', '118756', '102433', '102432', '102431', '148961', '148960', '148959', '147482', '153964', '122640', '153965',
      '143263', '143265', '143262', '143260', '143261', '143264', '143266', '119834', '102765', '102756', '119720', '103024',
      '101530', '119585', '103504', '103616'
    )
    GROUP BY a.code
    ORDER BY manager_count DESC;
  `;
  console.log('\nQuery 6: 65 Manager and Exit Load additions grouped by AMC:');
  console.table(q6);

  // Query 7: Confirmation of all 487 unique scheme codes
  const q7 = await prisma.$queryRaw`
    SELECT COUNT(DISTINCT mf.scheme_code)::int AS distinct_updated_schemes
    FROM mutual_funds mf
    JOIN amcs a ON a.id = mf.amc_id
    WHERE (a.code IN ('tata-mf', 'dsp-mf', 'quantum-mf') AND mf.portfolio_status = 'PORTFOLIO_VERIFIED')
       OR mf.scheme_code IN (
      '141807', '141810', '141862', '140814', '140809', '140811', '119134', '116547', '140812', '116548', '140813', '140810',
      '105758', '118988', '105757', '102000', '119017', '102001', '145551', '118666', '100376', '100375', '106260', '100377', '118665',
      '118775', '113177', '113178', '113179', '118777', '118652', '101163', '106252', '106253', '101162', '101161', '118651',
      '118758', '118756', '102433', '102432', '102431', '148961', '148960', '148959', '147482', '153964', '122640', '153965',
      '143263', '143265', '143262', '143260', '143261', '143264', '143266', '119834', '102765', '102756', '119720', '103024',
      '101530', '119585', '103504', '103616'
       );
  `;
  console.log('\nQuery 7: Total distinct schemes updated:');
  console.table(q7);
}

runPureSqlAudit().catch(console.error).finally(() => prisma.$disconnect());
