const { PrismaClient } = require('@prisma/client');
const xlsx = require('xlsx');

const prisma = new PrismaClient({
  datasources: {
    db: {
      url: 'postgresql://postgres:7043@localhost:5432/mf_tracker_task4_isolated?schema=public'
    }
  }
});

async function main() {
  const wb = xlsx.readFile('backend/data/verified-disclosures/71_tata_all_schemes_2024_09.xlsx');
  const tataUnavailable = await prisma.mutualFund.findMany({
    where: { amcId: 16, portfolioStatus: 'PORTFOLIO_UNAVAILABLE' },
    select: { id: true, schemeCode: true, schemeName: true, isin: true }
  });

  const matches = [];
  for (const sheet of wb.SheetNames) {
    if (['Index', 'Dividend History', 'Tata Scheme Risk o Meter'].includes(sheet)) continue;
    const ws = wb.Sheets[sheet];
    const data = xlsx.utils.sheet_to_json(ws, { header: 1 });
    let schemeHeader = '';
    for (let r = 0; r < Math.min(6, data.length); r++) {
      if (data[r] && data[r].length > 0) {
        const text = data[r].filter(Boolean).join(' ');
        if (text.toLowerCase().includes('tata')) {
          schemeHeader = text;
          break;
        }
      }
    }

    // Match against tataUnavailable
    for (const fund of tataUnavailable) {
      const fundNorm = fund.schemeName.toLowerCase().replace(/[^a-z0-9]/g, '');
      const headNorm = schemeHeader.toLowerCase().replace(/[^a-z0-9]/g, '');
      if (headNorm.includes(fundNorm) || (fundNorm.length > 10 && headNorm.includes(fundNorm.slice(0, 15)))) {
        matches.push({ sheet, schemeHeader: schemeHeader.slice(0, 60), fund: fund.schemeName, code: fund.schemeCode, isin: fund.isin });
      }
    }
  }

  console.log(`Found ${matches.length} matches in Tata:`);
  matches.forEach(m => console.log(m));

  await prisma.$disconnect();
}

main().catch(console.error);
