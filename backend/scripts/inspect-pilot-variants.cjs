const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient({
  datasources: {
    db: { url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker_v2?schema=public' }
  }
});

async function main() {
  const pilots = [
    { amc: 'motilal-oswal-mf', search: 'Nasdaq 100' },
    { amc: 'tata-mf', search: 'Tata Digital India' },
    { amc: 'sbi-mf', search: 'SBI Contra' },
    { amc: 'nippon-mf', search: 'Nippon India Corporate Bond' },
    { amc: 'baroda-bnp-paribas-mf', search: 'Aggressive Hybrid' },
  ];

  for (const p of pilots) {
    console.log(`\n==================================================`);
    console.log(`SEARCH: AMC=${p.amc}, Name=${p.search}`);
    console.log(`==================================================`);
    const funds = await prisma.mutualFund.findMany({
      where: {
        amc: { code: p.amc },
        schemeName: { contains: p.search, mode: 'insensitive' }
      },
      include: { amc: true },
      orderBy: { schemeCode: 'asc' }
    });
    for (const f of funds) {
      console.log(`AMFI: ${f.schemeCode.padEnd(8)} | ISIN: ${(f.isin || 'N/A').padEnd(14)} | Plan: ${f.planType.padEnd(8)} | Option: ${f.optionType.padEnd(8)} | Status: ${f.portfolioStatus.padEnd(22)} | NAV: ₹${f.latestNav} | Name: ${f.schemeName}`);
    }
  }

  await prisma.$disconnect();
}

main().catch(async (e) => {
  console.error(e);
  await prisma.$disconnect();
  process.exit(1);
});
