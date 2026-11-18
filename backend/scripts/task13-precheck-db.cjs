const { PrismaClient } = require('../node_modules/@prisma/client');
const prisma = new PrismaClient({
  datasources: {
    db: {
      url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker_v2?schema=public'
    }
  }
});

const TARGETS = [
  { amfiCode: '119133', expectedName: 'Groww Large Cap Fund', expectedIsin: 'INF666M01600', plan: 'Direct', option: 'Growth' },
  { amfiCode: '150212', expectedName: 'Baroda BNP Paribas Mid Cap Fund', expectedIsin: 'INF251K01HQ0', plan: 'Direct', option: 'Growth' },
  { amfiCode: '118759', expectedName: 'Nippon India Pharma Fund', expectedIsin: 'INF204K01I50', plan: 'Direct', option: 'Growth' },
  { amfiCode: '118763', expectedName: 'Nippon India Power & Infra Fund', expectedIsin: 'INF204K01I92', plan: 'Direct', option: 'Growth' },
  { amfiCode: '118724', expectedName: 'Nippon India Consumption Fund', expectedIsin: 'INF204K01G52', plan: 'Direct', option: 'Growth' }
];

async function main() {
  console.log('=== VERIFYING TARGET SCHEMES IN DATABASE ===\n');

  for (const t of TARGETS) {
    const fund = await prisma.mutualFund.findUnique({
      where: { schemeCode: t.amfiCode },
      include: { amc: true, _count: { select: { holdings: true } } }
    });

    if (!fund) {
      console.log(`ERROR: Scheme ${t.amfiCode} NOT FOUND in DB!`);
      continue;
    }

    const matchesIsin = fund.isin === t.expectedIsin;
    const matchesPlan = fund.planType.toLowerCase() === t.plan.toLowerCase();
    const matchesOption = fund.optionType.toLowerCase() === t.option.toLowerCase();
    const statusOk = fund.portfolioStatus === 'PORTFOLIO_UNAVAILABLE';
    const zeroHoldings = fund._count.holdings === 0;

    console.log(`Scheme [${t.amfiCode}] "${fund.schemeName}" (AMC: ${fund.amc.name}):`);
    console.log(`  - DB ID: ${fund.id}`);
    console.log(`  - ISIN: ${fund.isin} (Matches: ${matchesIsin})`);
    console.log(`  - Plan: ${fund.planType} | Option: ${fund.optionType} (Matches: ${matchesPlan && matchesOption})`);
    console.log(`  - Status: ${fund.portfolioStatus} (OK: ${statusOk})`);
    console.log(`  - Holdings Count: ${fund._count.holdings} (Zero: ${zeroHoldings})`);
    console.log(`  - Verification: ${matchesIsin && matchesPlan && matchesOption && statusOk && zeroHoldings ? 'PASS (100% ELIGIBLE)' : 'FAIL'}\n`);
  }
}

main().catch(console.error).finally(() => prisma.$disconnect());
