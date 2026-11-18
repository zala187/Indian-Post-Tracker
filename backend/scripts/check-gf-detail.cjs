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

  const filePath = path.join(__dirname, '..', 'data', 'verified-disclosures', 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls');
  const wb = xlsx.readFile(filePath);
  const sheet = wb.Sheets['GF'];
  const excelRows = xlsx.utils.sheet_to_json(sheet, { header: 1, raw: false });

  console.log(`DB Holdings Count: ${fund.holdings.length}`);

  // In the DB, what are the last 10 holdings?
  console.log('\nLast 10 holdings in DB for 118668:');
  fund.holdings.slice(-10).forEach(h => {
    console.log(`ID: ${h.id} | ISIN: ${h.security?.isin} | Name: ${h.security?.name} | Qty: ${h.quantity} | Val: ₹${(Number(h.marketValueInInr)/1e7).toFixed(4)} Cr | Weight: ${h.percentageOfNav}%`);
  });

  // What were the first 10 holdings?
  console.log('\nFirst 5 holdings in DB for 118668:');
  fund.holdings.slice(0, 5).forEach(h => {
    console.log(`ID: ${h.id} | ISIN: ${h.security?.isin} | Name: ${h.security?.name} | Qty: ${h.quantity} | Val: ₹${(Number(h.marketValueInInr)/1e7).toFixed(4)} Cr | Weight: ${h.percentageOfNav}%`);
  });

  // Let's count how many rows are in Excel:
  // Rows 8 to 106: Listed Equities
  let listedEquitiesCount = 0;
  for (let i = 7; i <= 105; i++) {
    const r = excelRows[i];
    if (r && r[1] && r[1].startsWith('IN')) {
      listedEquitiesCount++;
    }
  }
  console.log(`\nListed Equities in Excel (Rows 8-106): ${listedEquitiesCount}`);

  // Row 109: Unlisted Equity (Globsyn Technologies, INE671B01034) - Value is 0.00
  console.log(`Row 109: Unlisted Equity: ${JSON.stringify(excelRows[108])}`);

  // Row 114: Triparty Repo: 47,601.28 Lakhs (0.95%)
  console.log(`Row 114: Triparty Repo: ${JSON.stringify(excelRows[113])}`);

  // Row 117: Cash Margin - Derivatives: 7,500.00 Lakhs (0.15%)
  console.log(`Row 117: Cash Margin - Derivatives: ${JSON.stringify(excelRows[116])}`);

  // Row 118: Cash Margin - CCIL: 289.12 Lakhs (0.01%)
  console.log(`Row 118: Cash Margin - CCIL: ${JSON.stringify(excelRows[117])}`);

  // Row 120: Net Current Assets: -7,006.56 Lakhs (-0.13%)
  console.log(`Row 120: Net Current Assets: ${JSON.stringify(excelRows[119])}`);

  // Look at the DB holdings:
  // Is Globsyn Technologies in the DB holdings for 118668?
  const globsyn = fund.holdings.find(h => h.security?.isin === 'INE671B01034');
  console.log(`Globsyn in DB: ${globsyn ? 'YES (ID: ' + globsyn.id + ')' : 'NO (Omitted because value is 0.00)'}`);

  // Let's check which 104 securities are in DB:
  const dbIsins = new Set(fund.holdings.map(h => h.security?.isin));
  console.log(`Distinct ISINs in DB: ${dbIsins.size}`);

  // Now, why was it 101 holdings earlier?
  // Let's check earlier sync logs:
  // In Log 15 (101 records):
  // Notice in early parsers, they only ingested listed equities (99 or 100) + Triparty Repo (1) = 101 records!
  // Or they omitted Cash Margin - Derivatives (Row 117), Cash Margin - CCIL (Row 118), and Net Current Assets (Row 120)!
  // 101 + 3 = 104!
  // The 3 additional holdings were the three non-repo money-market/liquidity items:
  // 1) Cash Margin - Derivatives (Row 117): Market Value ₹75.00 Cr (7,500.00 Lakhs), Weight 0.150%, Identifier SYN-CASHMARG-5814
  // 2) Cash Margin - CCIL (Row 118): Market Value ₹2.8912 Cr (289.12 Lakhs), Weight 0.010%, Identifier SYN-CASHMARG-39E5
  // 3) Net Current Assets (Row 120): Market Value -₹70.0656 Cr (-7,006.56 Lakhs), Weight -0.130%, Identifier SYN-NET-RECEIVABLES
  // Let's verify this exactly!

  await prisma.$disconnect();
}

main().catch(console.error);
