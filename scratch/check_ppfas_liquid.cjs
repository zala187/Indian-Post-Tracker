const { PrismaClient } = require('../backend/node_modules/@prisma/client');
const fs = require('fs');
const prisma = new PrismaClient();

async function checkMore() {
  const f143329 = await prisma.mutualFund.findUnique({
    where: { schemeCode: '143329' }
  });
  console.log('Scheme 143329 in DB:', f143329);

  // Check all schemes in mutual_funds containing 'Parag Parikh Liquid'
  const ppfasLiquid = await prisma.mutualFund.findMany({
    where: { schemeName: { contains: 'Parag Parikh Liquid' } },
    select: { id: true, schemeCode: true, schemeName: true, planType: true, optionType: true, portfolioStatus: true, aumCrores: true }
  });
  console.log('\nParag Parikh Liquid schemes in DB:');
  console.table(ppfasLiquid);

  // Check all 65 schemes in all_65_mgr_exit_audit.json
  const audit65 = JSON.parse(fs.readFileSync('scratch/all_65_mgr_exit_audit.json', 'utf8'));
  console.log('\nParent codes used in all_65_mgr_exit_audit.json:');
  const parentSummary = {};
  for (const r of audit65) {
    if (!parentSummary[r.parentCode]) {
      parentSummary[r.parentCode] = { name: r.parentName, count: 0, codes: [] };
    }
    parentSummary[r.parentCode].count++;
    parentSummary[r.parentCode].codes.push(r.code);
  }
  console.table(Object.entries(parentSummary).map(([pCode, info]) => ({
    parentCode: pCode,
    parentName: info.name,
    count: info.count,
    sampleCompanion: info.codes[0]
  })));
}

checkMore().catch(console.error).finally(() => prisma.$disconnect());
