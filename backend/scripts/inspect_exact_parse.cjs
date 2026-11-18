const { PrismaClient } = require('@prisma/client');
const xlsx = require('xlsx');
const path = require('path');

const prisma = new PrismaClient();

async function parseBarodaYR54() {
  console.log('\n--- 1. PARSING BARODA YR54 EXACTLY ---');
  const wbPath = path.resolve(__dirname, '../data/verified-disclosures/69_baroda_bnpparibas_2024_09.xls');
  const wb = xlsx.readFile(wbPath);
  const sheet = wb.Sheets['YR54'];
  const rows = xlsx.utils.sheet_to_json(sheet, { header: 1, raw: false });

  let totalVal = 0;
  let totalWt = 0;
  let holdings = [];

  for (let r = 0; r < rows.length; r++) {
    const row = rows[r];
    if (!row || row.length === 0) continue;

    // Check if col 2 is ISIN
    let isin = null;
    let name = null;
    let qty = null;
    let val = null;
    let wt = null;

    if (row[2] && String(row[2]).trim().startsWith('INE')) {
      isin = String(row[2]).trim();
      name = row[1];
      qty = row[4];
      val = parseFloat(String(row[5] || '').replace(/,/g, ''));
      wt = parseFloat(String(row[6] || '').replace(/,/g, '').replace(/%/g, ''));
    } else if (row[0] && String(row[0]).trim().startsWith('INE')) {
      isin = String(row[0]).trim();
      name = row[1];
      qty = row[3];
      val = parseFloat(String(row[4] || '').replace(/,/g, ''));
      wt = parseFloat(String(row[5] || '').replace(/,/g, '').replace(/%/g, ''));
    } else if (row[0] && String(row[0]).includes('TREPS') || (row[1] && String(row[1]).includes('TREPS')) || (row[0] && String(row[0]).includes('Net Receivables'))) {
      name = row[0] || row[1];
      val = parseFloat(String(row[5] || row[4] || row[1] || '').replace(/,/g, ''));
      wt = parseFloat(String(row[6] || row[5] || row[2] || '').replace(/,/g, '').replace(/%/g, ''));
      isin = 'SYN-CASH';
    }

    if (isin) {
      holdings.push({ isin, name, qty, val, wt, row: r + 1 });
      if (!isNaN(val)) totalVal += val;
      if (!isNaN(wt)) totalWt += wt;
    }
  }

  console.log(`Parsed ${holdings.length} holdings from Baroda YR54.`);
  console.log(`Total Value (Lakhs): ${totalVal.toFixed(2)} | Total Weight: ${totalWt.toFixed(4)}%`);
  console.log('Sample holdings:');
  console.log(holdings.slice(0, 3));
  console.log(holdings.slice(-3));
}

async function parseMonarch() {
  console.log('\n--- 2. PARSING MONARCH MNOVNFD EXACTLY ---');
  const wbPath = path.resolve(__dirname, '../data/verified-disclosures/93_monarch_overnight_2024_09.xls');
  const wb = xlsx.readFile(wbPath);
  const sheet = wb.Sheets['MNOVNFD'];
  const rows = xlsx.utils.sheet_to_json(sheet, { header: 1, raw: false });

  for (let r = 0; r < rows.length; r++) {
    const row = rows[r];
    if (row && row.length > 0) {
      console.log(`Row ${r+1}:`, row.filter(c => c !== undefined && c !== null).join(' | '));
    }
  }
}

async function parseGrowwTotalMarket() {
  console.log('\n--- 3. PARSING GROWW TOTAL MARKET (IB18) EXACTLY ---');
  const wbPath = path.resolve(__dirname, '../data/verified-disclosures/78_groww_monthly_portfolio_2024_09.xlsx');
  const wb = xlsx.readFile(wbPath);
  const sheet = wb.Sheets['IB18'];
  const rows = xlsx.utils.sheet_to_json(sheet, { header: 1, raw: false });

  let holdings = [];
  let totalVal = 0;
  let totalWt = 0;

  for (let r = 5; r < rows.length; r++) {
    const row = rows[r];
    if (!row || row.length === 0) continue;
    const isin = row[0];
    const name = row[1];
    const qty = row[3];
    const val = parseFloat(String(row[4] || '').replace(/,/g, ''));
    const wt = parseFloat(String(row[5] || '').replace(/,/g, '').replace(/%/g, ''));

    if (isin && String(isin).startsWith('INE')) {
      holdings.push({ isin, name, qty, val, wt, row: r + 1 });
      if (!isNaN(val)) totalVal += val;
      if (!isNaN(wt)) totalWt += wt;
    } else if (name && (name.includes('Repo') || name.includes('TREPS') || name.includes('Receivable') || name.includes('Current Assets'))) {
      holdings.push({ isin: 'CASH', name, qty, val, wt, row: r + 1 });
      if (!isNaN(val)) totalVal += val;
      if (!isNaN(wt)) totalWt += wt;
    }
  }

  console.log(`Parsed ${holdings.length} holdings from Groww IB18.`);
  console.log(`Total Value (Lakhs): ${totalVal.toFixed(2)} | Total Weight: ${totalWt.toFixed(4)}%`);
}

async function main() {
  await parseBarodaYR54();
  await parseMonarch();
  await parseGrowwTotalMarket();
}

main().catch(console.error).finally(() => prisma.$disconnect());
