import prisma from '../src/prisma.js';

async function main() {
  const codes = ['122639', '118668', '118989', '119598', '119018'];
  
  for (const code of codes) {
    const fund = await prisma.mutualFund.findUnique({
      where: { schemeCode: code },
      include: {
        holdings: {
          include: { security: true }
        }
      }
    });
    
    if (!fund) {
      console.log(`Scheme ${code} NOT FOUND in DB!`);
      continue;
    }
    
    // Check duplicates by isin
    const isinCounts = {};
    fund.holdings.forEach(h => {
      isinCounts[h.security.isin] = (isinCounts[h.security.isin] || 0) + 1;
    });
    
    const duplicates = Object.entries(isinCounts).filter(([isin, count]) => count > 1);
    
    console.log(`\nScheme ${code} (${fund.schemeName}):`);
    console.log(`  Total holdings in DB: ${fund.holdings.length}`);
    console.log(`  Unique ISINs:         ${Object.keys(isinCounts).length}`);
    console.log(`  Duplicates:           ${duplicates.length === 0 ? 'NONE (0 duplicates)' : JSON.stringify(duplicates)}`);
    
    // Check sum of percentage of nav
    const sumPct = fund.holdings.reduce((acc, h) => acc + Number(h.percentageOfNav || 0), 0);
    console.log(`  Sum of % to NAV:      ${sumPct.toFixed(2)}%`);
  }
}

main().catch(console.error).finally(() => prisma.$disconnect());
