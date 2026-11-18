const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function checkKnownIssues() {
  console.log('=== Checking Nippon Mapping Issues ===');

  const fmp150627 = await prisma.mutualFund.findUnique({ where: { schemeCode: '150627' } });
  console.log('FMP 150627 in DB:', fmp150627);

  const fmp144414 = await prisma.mutualFund.findUnique({ where: { schemeCode: '144414' } });
  console.log('FMP 144414 in DB:', fmp144414);

  const interval118691 = await prisma.mutualFund.findUnique({ where: { schemeCode: '118691' } });
  console.log('Interval 118691 in DB:', interval118691);

  const interval118671 = await prisma.mutualFund.findUnique({ where: { schemeCode: '118671' } });
  console.log('Interval 118671 in DB:', interval118671);

  await prisma.$disconnect();
}

checkKnownIssues().catch(console.error);
