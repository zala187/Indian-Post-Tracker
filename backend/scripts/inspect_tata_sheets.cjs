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
  console.log('Tata sheets count:', wb.SheetNames.length);

  const tataUnavailable = await prisma.mutualFund.findMany({
    where: { amcId: 16, portfolioStatus: 'PORTFOLIO_UNAVAILABLE' },
    select: { id: true, schemeCode: true, schemeName: true, isin: true }
  });
  console.log(`Tata unavailable funds: ${tataUnavailable.length}`);

  // Let's inspect each sheet's scheme title from row 0 to 4
  const sheetTitles = [];
  for (const sheet of wb.SheetNames) {
    const ws = wb.Sheets[sheet];
    const data = xlsx.utils.sheet_to_json(ws, { header: 1 });
    let title = '';
    for (let r = 0; r < Math.min(5, data.length); r++) {
      if (data[r] && data[r].length > 0) {
        const rowStr = data[r].filter(Boolean).join(' ');
        if (rowStr.toLowerCase().includes('tata')) {
          title = rowStr;
          break;
        }
      }
    }
    sheetTitles.push({ sheet, title });
  }

  for (const st of sheetTitles.slice(0, 20)) {
    console.log(`Sheet [${st.sheet}]: ${st.title.slice(0, 80)}`);
  }

  await prisma.$disconnect();
}

main().catch(console.error);
