const { PrismaClient } = require('@prisma/client');
const xlsx = require('xlsx');
const path = require('path');

const prisma = new PrismaClient();

async function checkSecurities() {
  // 1. Monarch
  const monarchIsins = ['SYN-RBI-REV-REPO', 'SYN-CCIL-TREPS', 'SYN-NET-RECEIVABLES'];
  const monarchFound = await prisma.security.findMany({ where: { isin: { in: monarchIsins } } });
  console.log('Monarch ISINs found in DB:', monarchFound.map(s => s.isin));

  // 2. Groww EV
  const growwIsins = ['INF666M01IH2', 'SYN-NET-RECEIVABLES'];
  const growwFound = await prisma.security.findMany({ where: { isin: { in: growwIsins } } });
  console.log('Groww EV ISINs found in DB:', growwFound.map(s => s.isin));

  // 3. Baroda YR54
  const wbPath = path.resolve(__dirname, '../data/verified-disclosures/69_baroda_bnpparibas_2024_09.xls');
  const wb = xlsx.readFile(wbPath);
  const sheet = wb.Sheets['YR54'];
  const rows = xlsx.utils.sheet_to_json(sheet, { header: 1, raw: true });

  const barodaIsins = [];
  for (let r = 6; r <= 76; r++) {
    const row = rows[r];
    if (!row || row.length === 0) continue;
    const col0 = row[0] ? String(row[0]).trim() : '';
    const col1 = row[1] ? String(row[1]).trim() : '';
    const col3 = row[3] ? String(row[3]).trim() : '';
    if (col1 === 'Sub Total' || col1 === 'Total' || col1 === '(b) Unlisted') continue;

    if (r >= 6 && r <= 56) {
      barodaIsins.push(col3);
    } else if (r === 63 || r === 64) {
      barodaIsins.push('FUT-' + col0);
    } else if (r === 69) {
      barodaIsins.push(col3);
    } else if (r === 73) {
      barodaIsins.push('SYN-CCIL-TREPS');
    } else if (r === 76) {
      barodaIsins.push('SYN-NET-RECEIVABLES');
    }
  }

  const barodaFound = await prisma.security.findMany({ where: { isin: { in: barodaIsins } } });
  console.log(`Baroda ISINs total: ${barodaIsins.length}, found in DB: ${barodaFound.length}`);

  const missingBaroda = barodaIsins.filter(isin => !barodaFound.some(s => s.isin === isin));
  console.log('Missing Baroda ISINs in DB:', missingBaroda);
}

checkSecurities().catch(console.error).finally(() => prisma.$disconnect());
