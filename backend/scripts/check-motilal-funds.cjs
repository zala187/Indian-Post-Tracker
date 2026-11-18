const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient({
  datasources: {
    db: {
      url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker_v2?schema=public'
    }
  }
});

async function main() {
  const motilalAmc = await prisma.amc.findFirst({
    where: { code: 'motilal-oswal-mf' },
    include: {
      mutualFunds: {
        where: { planType: 'Direct', optionType: 'Growth' },
        take: 15
      }
    }
  });

  console.log('Motilal AMC in DB:', motilalAmc ? motilalAmc.name : 'NOT FOUND');
  if (motilalAmc) {
    console.log('Total Motilal Direct Growth Funds in DB:', motilalAmc.mutualFunds.length);
    console.table(motilalAmc.mutualFunds.map(f => ({
      id: f.id,
      code: f.schemeCode,
      name: f.schemeName.substring(0, 45)
    })));
  }

  // Check if any fund name has Nasdaq
  const nasdaqFunds = await prisma.mutualFund.findMany({
    where: { schemeName: { contains: 'Nasdaq', mode: 'insensitive' } },
    select: { id: true, schemeCode: true, schemeName: true, planType: true, optionType: true }
  });
  console.log('\nAll Nasdaq funds in DB:');
  console.table(nasdaqFunds);

  await prisma.$disconnect();
}

main().catch(console.error);
