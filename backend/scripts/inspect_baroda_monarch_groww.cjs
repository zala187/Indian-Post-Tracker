const { PrismaClient } = require('@prisma/client');
const xlsx = require('xlsx');
const path = require('path');

const prisma = new PrismaClient();

async function checkBarodaYR54() {
  console.log('--- 1. PARSING BARODA YR54 ---');
  const wbPath = path.resolve(__dirname, '../data/verified-disclosures/69_baroda_bnpparibas_2024_09.xls');
  const wb = xlsx.readFile(wbPath);
  const sheet = wb.Sheets['YR54'];
  const rows = xlsx.utils.sheet_to_json(sheet, { header: 1, raw: false });

  let holdings = [];
  let grandTotalRow = null;

  for (let r = 0; r < rows.length; r++) {
    const row = rows[r];
    if (!row || row.length === 0) continue;
    const line = row.filter(Boolean).join(' | ');

    if (row[1] && String(row[1]).startsWith('INE') || (row[2] && String(row[2]).startsWith('INE'))) {
      const isin = String(row[1]).startsWith('INE') ? row[1] : row[2];
      const name = String(row[1]).startsWith('INE') ? row[0] : row[1];
      const qty = String(row[1]).startsWith('INE') ? row[3] : row[4];
      const val = String(row[1]).startsWith('INE') ? row[4] : row[5];
      const wt = String(row[1]).startsWith('INE') ? row[5] : row[6];
      holdings.push({ isin, name, qty, val, wt, rowNum: r + 1 });
    } else if (line.toLowerCase().includes('triparty') || line.toLowerCase().includes('repo') || line.toLowerCase().includes('net current assets') || line.toLowerCase().includes('receivable')) {
      holdings.push({ isin: 'CASH', name: line, rowNum: r + 1 });
    } else if (line.toLowerCase().includes('grand total') || line.toLowerCase().includes('net assets')) {
      grandTotalRow = { line, rowNum: r + 1 };
    }
  }

  console.log(`Found ${holdings.length} holdings in Baroda YR54.`);
  console.log('Sample holdings (first 3):', holdings.slice(0, 3));
  console.log('Grand total row:', grandTotalRow);
}

async function checkGrowwETFISIN() {
  console.log('\n--- 2. CHECKING GROWW ETF ISIN IN DB ---');
  const etfFund = await prisma.mutualFund.findUnique({
    where: { schemeCode: '152764' }
  });
  console.log('Groww ETF Scheme in DB (152764):', etfFund);
}

async function checkMonarchDetails() {
  console.log('\n--- 3. CHECKING MONARCH DETAILS ---');
  const mf = await prisma.mutualFund.findUnique({
    where: { schemeCode: '154706' },
    include: { amc: true }
  });
  console.log('Monarch Scheme 154706:', mf);
}

async function main() {
  await checkBarodaYR54();
  await checkGrowwETFISIN();
  await checkMonarchDetails();
}

main().catch(console.error).finally(() => prisma.$disconnect());
