const { PrismaClient } = require('@prisma/client');
require('dotenv').config({ path: require('path').resolve(__dirname, '../.env') });

const prismaIso = new PrismaClient({ datasources: { db: { url: process.env.ISOLATED_DATABASE_URL } } });

async function inspectSchemes() {
  const sample = await prismaIso.mutualFund.findMany({
    where: { amc: { code: 'ppfas-mf' } },
    select: { id: true, schemeCode: true, schemeName: true, planType: true, optionType: true, aumCrores: true, latestNav: true, expenseRatio: true, portfolioStatus: true }
  });
  console.log('PPFAS Schemes sample:', sample);

  // Check how many distinct amcId + schemeName exist
  const distinctAmcSchemeName = await prismaIso.mutualFund.groupBy({
    by: ['amcId', 'schemeName'],
    _count: { id: true }
  });
  console.log('Distinct amcId + schemeName count:', distinctAmcSchemeName.length);

  // Check how many have _count > 1
  const multiVariants = distinctAmcSchemeName.filter(g => g._count.id > 1);
  console.log('Groups with > 1 variant (same amcId + schemeName):', multiVariants.length);
  if (multiVariants.length > 0) {
    console.log('Sample multiVariant group:', multiVariants[0]);
    const variants = await prismaIso.mutualFund.findMany({
      where: { amcId: multiVariants[0].amcId, schemeName: multiVariants[0].schemeName },
      select: { id: true, schemeCode: true, schemeName: true, planType: true, optionType: true, aumCrores: true, latestNav: true, expenseRatio: true, portfolioStatus: true }
    });
    console.log('Variants in that group:', variants);
  }

  // Let's also inspect if schemeName in some funds has "- Direct" or if schemeName is already clean base name
  const sampleNamesWithDirect = await prismaIso.mutualFund.findMany({
    where: { schemeName: { contains: 'Direct' } },
    take: 5,
    select: { id: true, schemeCode: true, schemeName: true, planType: true, optionType: true }
  });
  console.log('Sample names with "Direct" in schemeName:', sampleNamesWithDirect);

  await prismaIso.$disconnect();
}

inspectSchemes().catch(console.error);
