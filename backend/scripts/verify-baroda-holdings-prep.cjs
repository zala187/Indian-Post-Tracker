const xlsx = require('xlsx');
const path = require('path');
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function inspectBarodaHoldings() {
  const wbPath = path.resolve(__dirname, '../data/verified-disclosures/69_baroda_bnpparibas_2024_09.xls');
  const wb = xlsx.readFile(wbPath);
  const sheet = wb.Sheets['YR54'];
  const rows = xlsx.utils.sheet_to_json(sheet, { header: 1, raw: true });

  const holdings = [];

  for (let r = 6; r <= 76; r++) {
    const row = rows[r];
    if (!row || row.length === 0) continue;
    const col0 = row[0] ? String(row[0]).trim() : '';
    const col1 = row[1] ? String(row[1]).trim() : '';
    const col3 = row[3] ? String(row[3]).trim() : '';

    if (col1 === 'Sub Total' || col1 === 'Total' || col1 === '(b) Unlisted') continue;

    if (r >= 6 && r <= 56) {
      // Listed Equity
      holdings.push({
        isin: col3,
        name: col1,
        sector: row[4] ? String(row[4]).trim() : null,
        assetType: 'EQUITY',
        qty: row[5],
        valLakhs: row[6],
        wt: Math.round(row[7] * 100 * 1000) / 1000 // rounded to 3 decimals
      });
    } else if (r === 63) {
      // ABBPOCT26 -> SYN-HITACHIE-B504
      holdings.push({
        isin: 'SYN-HITACHIE-B504',
        name: 'Hitachi Energy India Limited October 2026 Future',
        sector: 'Electrical Equipment',
        assetType: 'EQUITY',
        qty: row[5],
        valLakhs: row[6],
        wt: Math.round(row[7] * 100 * 1000) / 1000
      });
    } else if (r === 64) {
      // FEBAOCT26 -> SYN-THEFEDER-F9D7
      holdings.push({
        isin: 'SYN-THEFEDER-F9D7',
        name: 'The Federal Bank Limited October 2026 Future',
        sector: 'Banks',
        assetType: 'EQUITY',
        qty: row[5],
        valLakhs: row[6],
        wt: Math.round(row[7] * 100 * 1000) / 1000
      });
    } else if (r === 69) {
      // T-Bill
      holdings.push({
        isin: col3,
        name: col1,
        sector: 'Sovereign',
        assetType: 'DEBT',
        creditRating: 'SOVEREIGN',
        qty: row[5],
        valLakhs: row[6],
        wt: Math.round(row[7] * 100 * 1000) / 1000
      });
    } else if (r === 73) {
      // TREPS
      holdings.push({
        isin: 'SYN-CLEARINGCORP',
        name: 'Clearing Corporation of India Ltd',
        sector: 'Cash & Cash Equivalents',
        assetType: 'CASH_EQUIVALENT',
        qty: null,
        valLakhs: row[6],
        wt: Math.round(row[7] * 100 * 1000) / 1000
      });
    } else if (r === 76) {
      // Net Receivables
      holdings.push({
        isin: 'SYN-NET-RECEIVABLES',
        name: 'Net Receivables / (Payables)',
        sector: 'Cash & Cash Equivalents',
        assetType: 'CASH_EQUIVALENT',
        qty: null,
        valLakhs: row[6],
        wt: Math.round(row[7] * 100 * 1000) / 1000
      });
    }
  }

  console.log(`Prepared ${holdings.length} holdings for Baroda Large & Mid Cap`);
  const isinList = holdings.map(h => h.isin);
  const existingSecurities = await prisma.security.findMany({
    where: { isin: { in: isinList } }
  });
  console.log(`Found ${existingSecurities.length} / ${holdings.length} securities in DB`);
  const existingMap = new Set(existingSecurities.map(s => s.isin));
  const missing = holdings.filter(h => !existingMap.has(h.isin));
  console.log('Missing securities count:', missing.length);
  if (missing.length > 0) {
    console.log('Missing securities:', missing);
  }
}

inspectBarodaHoldings().catch(console.error).finally(() => prisma.$disconnect());
