const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function testBroadMatching() {
  const { adapterRegistry } = await import('../src/scraper/adapters/AdapterRegistry.js');
  const activeAdapters = adapterRegistry.getActiveAdaptersWithWorkbooks();

  console.log('=== Testing Broad Scheme Matching across All Plans & Options ===\n');

  let totalMatched = 0;
  for (const adapter of activeAdapters) {
    // Get all schemes for this AMC from DB
    const dbSchemes = await prisma.mutualFund.findMany({
      where: { amc: { code: adapter.amcCode } },
      select: {
        id: true,
        schemeCode: true,
        schemeName: true,
        planType: true,
        optionType: true,
        category: true,
        portfolioStatus: true,
      }
    });

    let matchedForAmc = 0;

    // Check against adapter's sheet index
    if (adapter.loadIndexMap) {
      const indexMap = adapter.loadIndexMap();
      for (const scheme of dbSchemes) {
        const cleanSchemeName = scheme.schemeName
          .replace(new RegExp(`^${adapter.amcName.split(' ')[0]}\\s+`, 'i'), '')
          .replace(/\s*-\s*Direct.*$/i, '')
          .replace(/\s*-\s*Regular.*$/i, '')
          .replace(/\s*-\s*Growth.*$/i, '')
          .replace(/\s*-\s*IDCW.*$/i, '')
          .replace(/\s*-\s*Dividend.*$/i, '')
          .replace(/\s*-\s*Payout.*$/i, '')
          .replace(/\s*-\s*Reinvestment.*$/i, '')
          .replace(/\s*Plan.*$/i, '')
          .trim();

        for (const [sheetCode, rawName] of indexMap.entries()) {
          const indexClean = (typeof rawName === 'object' ? rawName.rawName : rawName)
            .replace(new RegExp(`^${adapter.amcName.split(' ')[0]}\\s+`, 'i'), '')
            .split('(')[0]
            .trim();

          if (
            indexClean.toLowerCase() === cleanSchemeName.toLowerCase() ||
            (cleanSchemeName.length > 5 && indexClean.toLowerCase().includes(cleanSchemeName.toLowerCase())) ||
            (indexClean.length > 5 && cleanSchemeName.toLowerCase().includes(indexClean.toLowerCase()))
          ) {
            matchedForAmc++;
            break;
          }
        }
      }
    } else if (adapter.loadSheetTitles) {
      const titleMap = adapter.loadSheetTitles();
      for (const scheme of dbSchemes) {
        const cleanSchemeName = scheme.schemeName
          .replace(/^Groww\s+/i, '')
          .replace(/\s*-\s*Direct.*$/i, '')
          .replace(/\s*-\s*Regular.*$/i, '')
          .replace(/\s*-\s*Growth.*$/i, '')
          .replace(/\s*-\s*IDCW.*$/i, '')
          .trim();

        for (const [sheetName, rawTitle] of titleMap.entries()) {
          const titleClean = rawTitle
            .replace(/^[A-Z0-9]+[-_ ]/i, '')
            .replace(/^Groww\s+/i, '')
            .split('(')[0]
            .trim();

          if (
            titleClean.toLowerCase() === cleanSchemeName.toLowerCase() ||
            (cleanSchemeName.length > 5 && titleClean.toLowerCase().includes(cleanSchemeName.toLowerCase())) ||
            (titleClean.length > 5 && cleanSchemeName.toLowerCase().includes(titleClean.toLowerCase()))
          ) {
            matchedForAmc++;
            break;
          }
        }
      }
    } else if (adapter.schemeWorkbookMap) {
      // Standalone workbooks (PPFAS, HDFC, Motilal, Capitalmind, Monarch)
      // Check all schemes of this AMC whose name matches
      for (const scheme of dbSchemes) {
        for (const [code, cfg] of Object.entries(adapter.schemeWorkbookMap)) {
          const baseFund = await prisma.mutualFund.findUnique({ where: { schemeCode: code } });
          if (!baseFund) continue;
          const cleanBase = baseFund.schemeName
            .replace(/\s*-\s*Direct.*$/i, '')
            .replace(/\s*-\s*Regular.*$/i, '')
            .replace(/\s*-\s*Growth.*$/i, '')
            .trim();
          if (scheme.schemeName.toLowerCase().includes(cleanBase.toLowerCase())) {
            matchedForAmc++;
            break;
          }
        }
      }
    }

    console.log(`AMC ${adapter.amcCode}: ${matchedForAmc} / ${dbSchemes.length} total schemes matched!`);
    totalMatched += matchedForAmc;
  }

  console.log(`\nTOTAL MATCHED SCHEMES ACROSS ALL PLANS/OPTIONS: ${totalMatched}`);
  await prisma.$disconnect();
}

testBroadMatching().catch(console.error);
