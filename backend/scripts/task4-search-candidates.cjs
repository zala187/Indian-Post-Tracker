const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient({
  datasources: {
    db: {
      url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker_v2?schema=public'
    }
  }
});

async function main() {
  console.log('=== SEARCHING FOR CANDIDATE SCHEMES IN mutual_funds TABLE ===\n');

  // Candidate 1: Motilal Oswal Nasdaq 100 FoF
  const motilal = await prisma.mutualFund.findMany({
    where: {
      schemeName: { contains: 'Nasdaq 100', mode: 'insensitive' },
      planType: 'Direct',
      optionType: 'Growth'
    },
    include: { amc: true, holdings: true }
  });
  console.log('Motilal / Nasdaq 100 candidates:');
  console.table(motilal.map(f => ({
    id: f.id,
    code: f.schemeCode,
    name: f.schemeName.substring(0, 45),
    plan: f.planType,
    option: f.optionType,
    holdingsCount: f.holdings.length,
    amc: f.amc?.code
  })));

  // Candidate 2: Nippon India Balanced Advantage, Liquid, ELSS Tax Saver, Aggressive Hybrid, Index Nifty 50
  const nipponCandidates = await prisma.mutualFund.findMany({
    where: {
      amc: { code: 'nippon-mf' },
      planType: 'Direct',
      optionType: 'Growth',
      OR: [
        { schemeName: { contains: 'Balanced Advantage', mode: 'insensitive' } },
        { schemeName: { contains: 'Liquid Fund', mode: 'insensitive' } },
        { schemeName: { contains: 'Tax Saver', mode: 'insensitive' } },
        { schemeName: { contains: 'Aggressive Hybrid', mode: 'insensitive' } },
        { schemeName: { contains: 'Nifty 50 Plan', mode: 'insensitive' } },
        { schemeName: { contains: 'Corporate Bond', mode: 'insensitive' } },
        { schemeName: { contains: 'Money Market', mode: 'insensitive' } },
        { schemeName: { contains: 'Gilt Fund', mode: 'insensitive' } }
      ]
    },
    include: { amc: true, holdings: true }
  });
  console.log('\nNippon India candidate schemes:');
  console.table(nipponCandidates.map(f => ({
    id: f.id,
    code: f.schemeCode,
    name: f.schemeName.substring(0, 45),
    plan: f.planType,
    option: f.optionType,
    holdingsCount: f.holdings.length
  })));

  // Candidate 3: Baroda BNP Paribas candidate schemes
  const barodaCandidates = await prisma.mutualFund.findMany({
    where: {
      amc: { code: 'baroda-bnp-paribas-mf' },
      planType: 'Direct',
      optionType: 'Growth',
      OR: [
        { schemeName: { contains: 'Aggressive Hybrid', mode: 'insensitive' } },
        { schemeName: { contains: 'Conservative Hybrid', mode: 'insensitive' } },
        { schemeName: { contains: 'Arbitrage', mode: 'insensitive' } },
        { schemeName: { contains: 'Consumption', mode: 'insensitive' } },
        { schemeName: { contains: 'Small Cap', mode: 'insensitive' } },
        { schemeName: { contains: 'Nifty 50 Index', mode: 'insensitive' } },
        { schemeName: { contains: 'Value Fund', mode: 'insensitive' } }
      ]
    },
    include: { amc: true, holdings: true }
  });
  console.log('\nBaroda BNP Paribas candidate schemes:');
  console.table(barodaCandidates.map(f => ({
    id: f.id,
    code: f.schemeCode,
    name: f.schemeName.substring(0, 45),
    plan: f.planType,
    option: f.optionType,
    holdingsCount: f.holdings.length
  })));

  await prisma.$disconnect();
}

main().catch(console.error);

async function checkMotilal() {
  const byCode = await prisma.mutualFund.findUnique({ where: { schemeCode: '145552' } });
  console.log('By Code 145552:', byCode);
  const byMotilal = await prisma.mutualFund.findMany({
    where: { schemeName: { contains: 'Motilal', mode: 'insensitive' } },
    take: 5
  });
  console.log('Motilal count in DB:', byMotilal.length);
  if (byMotilal.length > 0) console.log('Sample Motilal:', byMotilal[0]);
}
checkMotilal();
