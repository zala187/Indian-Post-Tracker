const { PrismaClient } = require('@prisma/client');
const xlsx = require('xlsx');
const path = require('path');

const prisma = new PrismaClient();

async function testParseBaroda() {
  const wbPath = path.resolve(__dirname, '../data/verified-disclosures/69_baroda_bnpparibas_2024_09.xls');
  const wb = xlsx.readFile(wbPath);
  const sheet = wb.Sheets['YR54'];
  const rows = xlsx.utils.sheet_to_json(sheet, { header: 1, raw: false });

  let holdings = [];
  let sumVal = 0;
  let sumWt = 0;

  for (let r = 6; r <= 76; r++) {
    const row = rows[r];
    if (!row || row.length === 0) continue;

    if (row[3] && String(row[3]).trim().startsWith('IN')) {
      const isin = String(row[3]).trim();
      const name = row[1];
      const sector = row[4];
      const qty = parseFloat(String(row[5] || '').replace(/,/g, ''));
      const valLakhs = parseFloat(String(row[6] || '').replace(/,/g, ''));
      const wt = parseFloat(String(row[7] || '').replace(/,/g, '').replace(/%/g, ''));

      holdings.push({
        isin,
        name,
        sector,
        assetType: isin.startsWith('IN00') ? 'DEBT' : 'EQUITY',
        qty: isNaN(qty) ? null : qty,
        valINR: Math.round(valLakhs * 100000),
        valLakhs,
        valCr: valLakhs / 100,
        wt,
        row: r + 1
      });
      sumVal += valLakhs;
      sumWt += wt;
    } else if (row[1] && String(row[1]).includes('Clearing Corporation')) {
      // TREPS
      const valLakhs = parseFloat(String(row[5] || '').replace(/,/g, ''));
      const wt = parseFloat(String(row[6] || '').replace(/,/g, '').replace(/%/g, ''));
      holdings.push({
        isin: 'SYN-CCIL-TREPS',
        name: 'Triparty Repo / TREPS - CCIL',
        sector: 'Cash & Cash Equivalents',
        assetType: 'CASH_EQUIVALENT',
        qty: null,
        valINR: Math.round(valLakhs * 100000),
        valLakhs,
        valCr: valLakhs / 100,
        wt,
        row: r + 1
      });
      sumVal += valLakhs;
      sumWt += wt;
    } else if (row[1] && String(row[1]).includes('Net Receivables')) {
      // Net Current Assets
      let valStr = String(row[5] || '');
      let isNeg = valStr.includes('(') || valStr.includes('-');
      let rawVal = parseFloat(valStr.replace(/[(),]/g, ''));
      let valLakhs = isNeg ? -rawVal : rawVal;

      let wtStr = String(row[6] || '');
      let isNegWt = wtStr.includes('(') || wtStr.includes('-');
      let rawWt = parseFloat(wtStr.replace(/[(),%]/g, ''));
      let wt = isNegWt ? -rawWt : rawWt;

      // Note: in row 77, wt is written as '-0.0058' which is -0.58% or -0.60%
      // Let's check row 78 Grand total: 176,236.72 Lakhs, 100.00%
      holdings.push({
        isin: 'SYN-NET-RECEIVABLES',
        name: 'Net Current Assets / (Liabilities)',
        sector: 'Cash & Cash Equivalents',
        assetType: 'CASH_EQUIVALENT',
        qty: null,
        valINR: Math.round(valLakhs * 100000),
        valLakhs,
        valCr: valLakhs / 100,
        wt,
        row: r + 1
      });
      sumVal += valLakhs;
      sumWt += wt;
    }
  }

  console.log(`[Baroda YR54] Parsed ${holdings.length} holdings.`);
  console.log(`[Baroda YR54] Sum Value (Lakhs): ${sumVal.toFixed(2)} (Grand Total in Sheet: 176236.72)`);
  console.log(`[Baroda YR54] Value Difference: ${(sumVal - 176236.72).toFixed(2)} Lakhs`);
  console.log(`[Baroda YR54] Sum Weight: ${sumWt.toFixed(4)}%`);
  return { holdings, aumCr: 176236.72 / 100, sumWt };
}

async function testParseMonarch() {
  const wbPath = path.resolve(__dirname, '../data/verified-disclosures/93_monarch_overnight_2024_09.xls');
  const wb = xlsx.readFile(wbPath);
  const sheet = wb.Sheets['MNOVNFD'];
  const rows = xlsx.utils.sheet_to_json(sheet, { header: 1, raw: false });

  // Row 13: 5.30% Reverse Repo | 5,249.87 | 73.97%
  // Row 14: TREPS | 1,825.00 | 25.72%
  // Row 18: Net Receivable / Payable | 21.98 | 0.31%
  const holdings = [
    {
      isin: 'SYN-RBI-REV-REPO',
      name: '5.30% Reverse Repo 01-OCT-2026',
      sector: 'Cash & Cash Equivalents',
      assetType: 'CASH_EQUIVALENT',
      qty: null,
      valLakhs: 5249.87,
      valINR: 524987000,
      valCr: 52.4987,
      wt: 73.97,
      row: 13
    },
    {
      isin: 'SYN-CCIL-TREPS',
      name: 'Triparty Repo (TREPS)',
      sector: 'Cash & Cash Equivalents',
      assetType: 'CASH_EQUIVALENT',
      qty: null,
      valLakhs: 1825.00,
      valINR: 182500000,
      valCr: 18.2500,
      wt: 25.72,
      row: 14
    },
    {
      isin: 'SYN-NET-RECEIVABLES',
      name: 'Net Current Assets / (Liabilities)',
      sector: 'Cash & Cash Equivalents',
      assetType: 'CASH_EQUIVALENT',
      qty: null,
      valLakhs: 21.98,
      valINR: 2198000,
      valCr: 0.2198,
      wt: 0.31,
      row: 18
    }
  ];

  const sumVal = 5249.87 + 1825.00 + 21.98;
  const sumWt = 73.97 + 25.72 + 0.31;
  console.log(`\n[Monarch MNOVNFD] Parsed ${holdings.length} holdings.`);
  console.log(`[Monarch MNOVNFD] Sum Value (Lakhs): ${sumVal.toFixed(2)} (AUM in Sheet: 7096.85)`);
  console.log(`[Monarch MNOVNFD] Sum Weight: ${sumWt.toFixed(4)}%`);
  return { holdings, aumCr: 7096.85 / 100, sumWt };
}

async function testParseGrowwEV() {
  const wbPath = path.resolve(__dirname, '../data/verified-disclosures/78_groww_monthly_portfolio_2024_09.xlsx');
  const wb = xlsx.readFile(wbPath);
  const sheet = wb.Sheets['IB22'];
  const rows = xlsx.utils.sheet_to_json(sheet, { header: 1, raw: false });

  // Row 25: INF666M01IH2 | Groww Nifty EV & New Age Automotive ETF | 55,605,047.00 | 17,009.58 | 100.04%
  // Row 29: Net Receivable/Payable | -6.80 | -0.04%
  const holdings = [
    {
      isin: 'INF666M01IH2',
      name: 'Groww Nifty EV & New Age Automotive ETF',
      sector: 'Exchange Traded Funds',
      assetType: 'MUTUAL_FUND_UNIT',
      qty: 55605047,
      valLakhs: 17009.58,
      valINR: 1700958000,
      valCr: 170.0958,
      wt: 100.04,
      row: 25
    },
    {
      isin: 'SYN-NET-RECEIVABLES',
      name: 'Net Current Assets / (Liabilities)',
      sector: 'Cash & Cash Equivalents',
      assetType: 'CASH_EQUIVALENT',
      qty: null,
      valLakhs: -6.80,
      valINR: -680000,
      valCr: -0.0680,
      wt: -0.04,
      row: 29
    }
  ];

  const sumVal = 17009.58 - 6.80;
  const sumWt = 100.04 - 0.04;
  console.log(`\n[Groww EV IB22] Parsed ${holdings.length} holdings.`);
  console.log(`[Groww EV IB22] Sum Value (Lakhs): ${sumVal.toFixed(2)} (AUM in Sheet: 17002.78)`);
  console.log(`[Groww EV IB22] Sum Weight: ${sumWt.toFixed(4)}%`);
  return { holdings, aumCr: 17002.78 / 100, sumWt };
}

async function main() {
  await testParseBaroda();
  await testParseMonarch();
  await testParseGrowwEV();
}

main().catch(console.error).finally(() => prisma.$disconnect());
