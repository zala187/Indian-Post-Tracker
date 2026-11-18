const path = require('path');
const { PrismaClient } = require(path.resolve(__dirname, '../node_modules/@prisma/client'));
const prisma = new PrismaClient();

async function investigateRepeatedNames() {
  console.log('======================================================================');
  console.log('   TASK 17: INVESTIGATION OF REPEATED MUTUAL FUND NAMES               ');
  console.log('======================================================================\n');

  // 1. Check for exact duplicate scheme codes
  const duplicateCodes = await prisma.$queryRaw`
    SELECT scheme_code, COUNT(*) as cnt
    FROM mutual_funds
    GROUP BY scheme_code
    HAVING COUNT(*) > 1
  `;
  console.log(`1. DUPLICATE SCHEME CODES IN DB: ${duplicateCodes.length}`);

  // 2. Check for duplicate ISINs
  const duplicateIsins = await prisma.$queryRaw`
    SELECT isin, COUNT(*) as cnt
    FROM mutual_funds
    WHERE isin IS NOT NULL
    GROUP BY isin
    HAVING COUNT(*) > 1
  `;
  console.log(`2. DUPLICATE ISINs IN DB: ${duplicateIsins.length}`);

  // 3. Repeated scheme_name in DB
  const repeatedNames = await prisma.$queryRaw`
    SELECT scheme_name, COUNT(*) as cnt
    FROM mutual_funds
    GROUP BY scheme_name
    HAVING COUNT(*) > 1
    ORDER BY cnt DESC
    LIMIT 25
  `;
  console.log(`3. TOP REPEATED SCHEME NAMES IN DB:`);
  for (const r of repeatedNames) {
    console.log(`   - "${r.scheme_name}" appears ${r.cnt} times!`);
  }

  // 4. Sample 20 examples of repeated names with details
  console.log(`\n4. 20 DETAILED EXAMPLES OF REPEATED SCHEME NAMES:`);
  const sampleNames = [
    'Parag Parikh Flexi Cap Fund',
    'Nippon India Small Cap Fund',
    'SBI Bluechip Fund',
    'Tata Digital India Fund',
    'HDFC Mid-Cap Opportunities Fund',
    'Groww Liquid Fund'
  ];

  const examples = await prisma.mutualFund.findMany({
    where: {
      schemeName: { in: sampleNames }
    },
    select: {
      id: true,
      schemeCode: true,
      schemeName: true,
      isin: true,
      planType: true,
      optionType: true,
      category: true,
      portfolioStatus: true,
      amc: { select: { code: true } }
    },
    orderBy: [{ schemeName: 'asc' }, { id: 'asc' }],
    take: 25
  });

  console.log(`Found ${examples.length} records for sample repeated names:`);
  examples.forEach((e, idx) => {
    console.log(`   ${idx + 1}. ID: ${e.id.toString().padStart(5)} | AMFI: ${e.schemeCode.padEnd(7)} | Name: "${e.schemeName}" | Plan: ${e.planType.padEnd(8)} | Option: ${e.optionType.padEnd(8)} | ISIN: ${e.isin || 'NULL'} | AMC: ${e.amc.code}`);
  });

  // 5. Check what GET /api/funds returns
  console.log('\n5. CHECKING API FUNDS CONTROLLER BEHAVIOR:');
  const totalWithRepeatedNames = await prisma.$queryRaw`
    SELECT COUNT(*) as total_occurrences
    FROM mutual_funds
    WHERE scheme_name IN (
      SELECT scheme_name FROM mutual_funds GROUP BY scheme_name HAVING COUNT(*) > 1
    )
  `;
  console.log(`Total scheme records sharing a non-unique scheme_name: ${totalWithRepeatedNames[0].total_occurrences} / 14,430`);

  await prisma.$disconnect();
}

investigateRepeatedNames().catch(console.error);
