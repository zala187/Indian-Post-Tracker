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
  console.log('=== AUDITING PPFAS FUND 122639 ===\n');

  const fund = await prisma.mutualFund.findUnique({
    where: { schemeCode: '122639' },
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

  if (!fund) {
    console.log('Fund 122639 not found!');
    return;
  }

  console.log(`Fund ID: ${fund.id} | Code: ${fund.schemeCode} | Name: ${fund.schemeName}`);
  console.log(`AUM Crores: ${fund.aumCrores} | Expense Ratio: ${fund.expenseRatio}`);
  console.log(`Total Holdings Count: ${fund.holdings.length}`);

  // Check sync logs
  console.log('\nSync Logs for 122639:');
  fund.syncLogs.forEach(l => {
    console.log(`  Log ID: ${l.id} | Records: ${l.recordsProcessed} | Status: ${l.status} | Date: ${l.startedAt?.toISOString()} | Source: ${l.source}`);
  });

  // Check for any demo/seed indicators
  const demoHoldings = fund.holdings.filter(h => 
    h.sourceFile?.includes('seed') ||
    h.sourceFile?.includes('demo') ||
    h.security?.name?.includes('Demo') ||
    h.security?.isin?.includes('DEMO')
  );
  console.log(`\nDemo/Seed holdings found in DB for 122639: ${demoHoldings.length}`);

  // Check source files of all 102 holdings
  const sourceFiles = new Set(fund.holdings.map(h => h.sourceFile));
  console.log('Source files across all 102 holdings:');
  sourceFiles.forEach(s => console.log(`  - ${s}`));

  // Compare with the official September 30, 2026 workbook
  const filePath = path.join(__dirname, '..', 'data', 'verified-disclosures', 'PPFCF_PPFAS_Monthly_Portfolio_Report_September_30_2026.xlsx');
  console.log(`\nReading official workbook: ${filePath}`);
  const wb = xlsx.readFile(filePath);
  const sheetName = wb.SheetNames[0];
  console.log(`Workbook sheets: ${wb.SheetNames.join(', ')} (using ${sheetName})`);
  const sheet = wb.Sheets[sheetName];
  const rows = xlsx.utils.sheet_to_json(sheet, { header: 1 });
  console.log(`Total rows in workbook: ${rows.length}`);

  // Let's inspect the holdings in DB vs rows in Excel
  let sumWeight = 0;
  let sumValue = 0;
  fund.holdings.forEach(h => {
    sumWeight += Number(h.weightPercentage || 0);
    sumValue += Number(h.marketValueCrores || 0);
  });
  console.log(`Sum of DB holding weights: ${sumWeight.toFixed(4)}%`);
  console.log(`Sum of DB market value: ₹${sumValue.toFixed(4)} Cr`);
  console.log(`Disclosed AUM in DB: ₹${Number(fund.aumCrores).toFixed(4)} Cr`);
  console.log(`AUM vs Value variance: ${Math.abs(sumValue - Number(fund.aumCrores)).toFixed(6)} Cr`);

  await prisma.$disconnect();
}

main().catch(console.error);
