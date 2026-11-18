const { PrismaClient } = require('../node_modules/@prisma/client');
const prisma = new PrismaClient({
  datasources: {
    db: { url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker_v2?schema=public' }
  }
});

async function verifyHdfcMidCap() {
  const fund = await prisma.mutualFund.findUnique({
    where: { schemeCode: '118989' },
    include: {
      amc: true,
      holdings: {
        include: { security: true },
        orderBy: { percentageOfNav: 'desc' }
      }
    }
  });

  console.log('======================================================================');
  console.log(`   SCHEME 118989: ${fund.schemeName} (AMC: ${fund.amc.name})`);
  console.log(`   ISIN: ${fund.isin} | Category: ${fund.category} | AUM: ₹${fund.aumCrores} Cr`);
  console.log(`   NAV: ₹${fund.latestNav} (${fund.navDate}) | Manager: ${fund.fundManager}`);
  console.log(`   Benchmark: ${fund.benchmark} | Exit Load: ${fund.exitLoad}`);
  console.log(`   Total Holdings Count: ${fund.holdings.length}`);
  console.log('======================================================================\n');

  let sumPct = 0;
  let sumVal = 0;
  console.log('Top 15 Holdings:');
  fund.holdings.slice(0, 15).forEach((h, i) => {
    console.log(`  ${String(i + 1).padStart(2, ' ')}. ${h.security.name.padEnd(35, ' ')} | ISIN: ${h.security.isin} | Sector: ${(h.security.sector || 'N/A').padEnd(25, ' ')} | Qty: ${String(h.quantity || 'N/A').padStart(10, ' ')} | Mkt Val: ₹${(Number(h.marketValueInInr) / 10000000).toFixed(2).padStart(8, ' ')} Cr | Weight: ${Number(h.percentageOfNav).toFixed(3)}%`);
  });

  console.log('\nBottom 5 Holdings:');
  fund.holdings.slice(-5).forEach((h, i) => {
    console.log(`  ${String(fund.holdings.length - 5 + i + 1).padStart(2, ' ')}. ${h.security.name.padEnd(35, ' ')} | ISIN: ${h.security.isin} | Sector: ${(h.security.sector || 'N/A').padEnd(25, ' ')} | Qty: ${String(h.quantity || 'N/A').padStart(10, ' ')} | Mkt Val: ₹${(Number(h.marketValueInInr) / 10000000).toFixed(2).padStart(8, ' ')} Cr | Weight: ${Number(h.percentageOfNav).toFixed(3)}%`);
  });

  fund.holdings.forEach(h => {
    sumPct += Number(h.percentageOfNav);
    sumVal += Number(h.marketValueInInr);
  });

  console.log('\nPortfolio Summary:');
  console.log(`  Total Portfolio Percentage: ${sumPct.toFixed(3)}%`);
  console.log(`  Total Portfolio Market Value: ₹${(sumVal / 10000000).toFixed(2)} Cr`);

  // Verify portfolioMonth
  const months = new Set(fund.holdings.map(h => h.portfolioMonth.toISOString().slice(0, 10)));
  console.log(`  Portfolio Months present: ${Array.from(months).join(', ')}`);

  await prisma.$disconnect();
}

verifyHdfcMidCap().catch(console.error);
