const { PrismaClient } = require('@prisma/client');
const xlsx = require('xlsx');
const path = require('path');

const prisma = new PrismaClient({
  datasources: {
    db: {
      url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker_v2?schema=public'
    }
  }
});

async function main() {
  const fund = await prisma.mutualFund.findUnique({
    where: { schemeCode: '118668' },
    include: {
      holdings: {
        include: { security: true },
        orderBy: { id: 'asc' }
      }
    }
  });

  console.log(`Total DB holdings for 118668: ${fund.holdings.length}`);

  // Let's print all non-equity holdings first
  const nonEquities = fund.holdings.filter(h => h.security?.assetType !== 'EQUITY');
  console.log('\n--- Non-Equity Holdings in DB (Mutual Fund Units & Cash/Liquidity) ---');
  nonEquities.forEach(h => {
    console.log(`ID: ${h.id} | ISIN: ${h.security?.isin} | Name: ${h.security?.name} | Qty: ${h.quantity} | Val: ₹${(Number(h.marketValueInInr)/1e7).toFixed(2)} Cr | Weight: ${h.percentageOfNav}% | Type: ${h.security?.assetType}`);
  });

  // Let's inspect the entire sheet 'GF' row by row
  const filePath = path.join(__dirname, '..', 'data', 'verified-disclosures', 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls');
  const wb = xlsx.readFile(filePath);
  const sheet = wb.Sheets['GF'];
  const rows = xlsx.utils.sheet_to_json(sheet, { header: 1, raw: false });

  console.log(`\n--- Sheet 'GF' Rows Summary (total rows: ${rows.length}) ---`);
  // Let's inspect rows around the end of equities and into mutual fund units / cash
  for (let i = 90; i < rows.length; i++) {
    const r = rows[i];
    if (r && r.length > 0) {
      console.log(`Row ${i + 1}: ${JSON.stringify(r)}`);
    }
  }

  // Let's check which 3 holdings were added when count went from 101 to 104!
  // In early syncs (like Log 15), what were the 101 holdings?
  // Let's inspect holding IDs:
  const ids = fund.holdings.map(h => h.id);
  console.log(`\nHolding ID range: min=${Math.min(...ids)}, max=${Math.max(...ids)}`);

  await prisma.$disconnect();
}

main().catch(console.error);
