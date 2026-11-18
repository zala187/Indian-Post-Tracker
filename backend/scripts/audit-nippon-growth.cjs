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
  console.log('=== AUDITING NIPPON GROWTH FUND 118668 ===\n');

  const fund = await prisma.mutualFund.findUnique({
    where: { schemeCode: '118668' },
    include: {
      holdings: {
        include: { security: true },
        orderBy: { id: 'asc' }
      },
      amc: true,
      syncLogs: {
        orderBy: { id: 'asc' }
      }
    }
  });

  console.log(`Fund ID: ${fund.id} | Code: ${fund.schemeCode} | Name: ${fund.schemeName}`);
  console.log(`Disclosed AUM: ₹${Number(fund.aumCrores).toFixed(2)} Cr | Expense Ratio: ${fund.expenseRatio}`);
  console.log(`Total Holdings Count in DB: ${fund.holdings.length}`);

  // Inspect the holdings by assetType
  const byType = {};
  fund.holdings.forEach(h => {
    const t = h.security?.assetType || 'UNKNOWN';
    byType[t] = (byType[t] || 0) + 1;
  });
  console.log('Holdings by Asset Type:', byType);

  // Inspect all DEBT holdings in this fund
  const debtHoldings = fund.holdings.filter(h => h.security?.assetType === 'DEBT' || h.security?.isin?.startsWith('IN00') || h.security?.isin?.startsWith('IN10'));
  console.log(`\nDebt / Sovereign holdings in DB (${debtHoldings.length}):`);
  debtHoldings.forEach(h => {
    console.log(`  ID: ${h.id} | ISIN: ${h.security?.isin} | Name: ${h.security?.name} | Qty: ${h.quantity} | Val: ₹${(Number(h.marketValueInInr)/1e7).toFixed(4)} Cr | Weight: ${Number(h.percentageOfNav).toFixed(3)}%`);
  });

  // Let's inspect NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls sheet 'GF'
  const filePath = path.join(__dirname, '..', 'data', 'verified-disclosures', 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls');
  console.log(`\nReading official workbook: ${filePath}`);
  const wb = xlsx.readFile(filePath);
  const sheet = wb.Sheets['GF'];
  const rows = xlsx.utils.sheet_to_json(sheet, { header: 1, raw: false });
  console.log(`Total rows in sheet 'GF': ${rows.length}`);

  // Find debt section in sheet GF
  console.log('\nScanning sheet GF for Debt / Treasury / Sovereign rows:');
  rows.forEach((r, idx) => {
    const rowStr = JSON.stringify(r);
    if (rowStr.toLowerCase().includes('bill') || rowStr.toLowerCase().includes('treasury') || rowStr.toLowerCase().includes('sovereign') || rowStr.toLowerCase().includes('gsec') || rowStr.includes('IN00') || rowStr.includes('IN10') || rowStr.toLowerCase().includes('repo') || rowStr.toLowerCase().includes('treps')) {
      console.log(`  Row ${idx + 1}: ${rowStr}`);
    }
  });

  // Calculate sum of weights and market values
  let sumWeight = 0;
  let sumVal = 0;
  fund.holdings.forEach(h => {
    sumWeight += Number(h.percentageOfNav);
    sumVal += Number(h.marketValueInInr);
  });
  console.log(`\nSum of percentageOfNav across all 104 holdings: ${sumWeight.toFixed(4)}%`);
  console.log(`Sum of marketValueInInr: ₹${(sumVal / 1e7).toFixed(4)} Cr`);
  console.log(`Disclosed AUM in DB: ₹${Number(fund.aumCrores).toFixed(4)} Cr`);
  console.log(`AUM vs Market Value Variance: ₹${Math.abs((sumVal / 1e7) - Number(fund.aumCrores)).toFixed(6)} Cr`);

  await prisma.$disconnect();
}

main().catch(console.error);
