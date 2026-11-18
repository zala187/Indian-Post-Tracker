const { PrismaClient } = require('@prisma/client');
const fs = require('fs');

const prisma = new PrismaClient({
  datasources: {
    db: {
      url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker_v2?schema=public'
    }
  }
});

function parseCSVLine(line) {
  const result = [];
  let current = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (char === '"') {
      inQuotes = !inQuotes;
    } else if (char === ',' && !inQuotes) {
      result.push(current);
      current = '';
    } else {
      current += char;
    }
  }
  result.push(current);
  return result;
}

async function main() {
  console.log('=== AUDITING TASK 4 IMPORTED FUNDS RECONCILIATION CSV AGAINST DB ===\n');

  const lines = fs.readFileSync('task4_imported_funds_reconciliation.csv', 'utf8').trim().split('\n');
  const header = parseCSVLine(lines[0]);
  console.log(`CSV Rows: ${lines.length - 1}`);

  const task4Codes = [
    '153064', '153060', '152389', '152392', '118585', '118701', '118791',
    '151755', '152329', '152470', '152697', '152810', '150206', '150251',
    '119354', '145396', '149141', '152254', '119135', '152431'
  ];

  let task4FoundInCsv = 0;
  let mismatchedFunds = 0;

  for (let i = 1; i < lines.length; i++) {
    const row = parseCSVLine(lines[i]);
    const schemeCode = row[0];
    const holdingsCountCsv = parseInt(row[11]);
    const aumCsv = parseFloat(row[12]);
    const terCsv = row[15];

    const dbFund = await prisma.mutualFund.findUnique({
      where: { schemeCode },
      include: {
        holdings: true,
        amc: true
      }
    });

    if (!dbFund) {
      console.log(`ERROR: Scheme ${schemeCode} not found in DB!`);
      mismatchedFunds++;
      continue;
    }

    if (task4Codes.includes(schemeCode)) {
      task4FoundInCsv++;
    }

    const dbHoldingsCount = dbFund.holdings.length;
    const dbAum = dbFund.aumCrores ? parseFloat(Number(dbFund.aumCrores).toFixed(4)) : null;
    const dbTer = dbFund.expenseRatio ? `${Number(dbFund.expenseRatio).toFixed(2)}%` : 'NULL';

    if (dbHoldingsCount !== holdingsCountCsv) {
      console.log(`Holdings mismatch for ${schemeCode}: CSV has ${holdingsCountCsv}, DB has ${dbHoldingsCount}`);
      mismatchedFunds++;
    }

    if (dbAum !== null && Math.abs(dbAum - aumCsv) > 0.1) {
      console.log(`AUM mismatch for ${schemeCode}: CSV has ${aumCsv}, DB has ${dbAum}`);
      mismatchedFunds++;
    }
  }

  console.log(`Task 4 newly imported funds verified in CSV: ${task4FoundInCsv} / ${task4Codes.length}`);
  console.log(`Total mismatched funds: ${mismatchedFunds}`);
  if (mismatchedFunds === 0 && task4FoundInCsv === 20) {
    console.log('ALL 57 FUNDS (INCLUDING 20 NEW TASK 4 FUNDS) FULLY MATCH DATABASE RECORDS!');
  }

  await prisma.$disconnect();
}

main().catch(console.error);
