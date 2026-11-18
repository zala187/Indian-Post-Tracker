const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const targetCodes = [
  '122639', '118668', '118989', '119598', '119018',
  '147481', '143269', '148958', '119727', '119721',
  '118778', '118650', '118759', '119133', '141808'
];

async function main() {
  const funds = await prisma.mutualFund.findMany({
    where: { schemeCode: { in: targetCodes } },
    select: { id: true }
  });
  const fundIds = funds.map(f => f.id);

  const holdings15 = await prisma.fundHolding.findMany({
    where: { mutualFundId: { in: fundIds } },
    include: { security: true }
  });

  const secMap = new Map();
  for (const h of holdings15) {
    if (!secMap.has(h.security.id)) {
      secMap.set(h.security.id, h.security);
    }
  }

  console.log(`=== ISSUE 3: SECTOR COVERAGE VERIFICATION ===`);
  console.log(`Total Unique Securities in 15 Funds: ${secMap.size}\n`);

  const byAssetType = {
    EQUITY: { total: 0, hasSector: 0, nullSector: 0, sampleSectors: new Set() },
    DEBT: { total: 0, hasSector: 0, nullSector: 0, sampleSectors: new Set() },
    CASH_EQUIVALENT: { total: 0, hasSector: 0, nullSector: 0, sampleSectors: new Set() },
    MUTUAL_FUND_UNIT: { total: 0, hasSector: 0, nullSector: 0, sampleSectors: new Set() }
  };

  const debtSectorSamples = [];
  const cashSectorSamples = [];

  for (const s of secMap.values()) {
    const group = byAssetType[s.assetType];
    group.total++;
    if (s.sector && s.sector.trim()) {
      group.hasSector++;
      group.sampleSectors.add(s.sector);
      if (s.assetType === 'DEBT') {
        debtSectorSamples.push({ isin: s.isin, name: s.name, sector: s.sector });
      }
      if (s.assetType === 'CASH_EQUIVALENT') {
        cashSectorSamples.push({ isin: s.isin, name: s.name, sector: s.sector });
      }
    } else {
      group.nullSector++;
    }
  }

  for (const [type, data] of Object.entries(byAssetType)) {
    console.log(`Asset Type: ${type}`);
    console.log(`  Total: ${data.total} | Has Sector: ${data.hasSector} | Null Sector: ${data.nullSector}`);
    console.log(`  Unique Sector Values: ${data.sampleSectors.size}`);
    console.log(`  Sample Sectors:`, Array.from(data.sampleSectors).slice(0, 5));
    console.log('');
  }

  console.log(`Sample DEBT securities with sector (${debtSectorSamples.length}):`);
  for (const d of debtSectorSamples.slice(0, 10)) {
    console.log(`  - ${d.isin} | ${d.name} | Sector: "${d.sector}"`);
  }

  console.log(`\nSample CASH_EQUIVALENT securities with sector (${cashSectorSamples.length}):`);
  for (const c of cashSectorSamples) {
    console.log(`  - ${c.isin} | ${c.name} | Sector: "${c.sector}"`);
  }
}

main().catch(console.error).finally(() => prisma.$disconnect());
