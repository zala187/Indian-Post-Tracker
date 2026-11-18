const { PrismaClient } = require('@prisma/client');
const xlsx = require('xlsx');
const path = require('path');

const prisma = new PrismaClient();

async function checkGrowwTotalMarket() {
  console.log('--- AUDITING GROWW TOTAL MARKET (IB18) ---');
  const wbPath = path.resolve(__dirname, '../data/verified-disclosures/78_groww_monthly_portfolio_2024_09.xlsx');
  const wb = xlsx.readFile(wbPath);
  const sheet = wb.Sheets['IB18'];
  const rows = xlsx.utils.sheet_to_json(sheet, { header: 1, raw: false });

  let sumVal = 0;
  let sumWeight = 0;
  let count = 0;

  for (let r = 5; r < rows.length; r++) {
    const row = rows[r];
    if (!row || row.length === 0) continue;
    const isin = row[0];
    const name = row[1];
    const valStr = row[4];
    const wtStr = row[5];

    if (row[0] && String(row[0]).startsWith('INE') || String(row[0]).startsWith('INF') || String(row[0]).startsWith('IN0')) {
      const val = parseFloat(String(valStr || '').replace(/,/g, ''));
      const wt = parseFloat(String(wtStr || '').replace(/,/g, '').replace(/%/g, ''));
      if (!isNaN(val)) sumVal += val;
      if (!isNaN(wt)) sumWeight += wt;
      count++;
    } else if (String(name).toLowerCase().includes('repo') || String(name).toLowerCase().includes('treps') || String(name).toLowerCase().includes('current assets') || String(name).toLowerCase().includes('receivable')) {
      const val = parseFloat(String(valStr || row[3] || '').replace(/,/g, ''));
      const wt = parseFloat(String(wtStr || row[4] || '').replace(/,/g, '').replace(/%/g, ''));
      console.log('Cash/Repo row:', name, val, wt);
      if (!isNaN(val)) sumVal += val;
      if (!isNaN(wt)) sumWeight += wt;
      count++;
    } else if (String(row[0]).toLowerCase().includes('total') || String(row[1]).toLowerCase().includes('total')) {
      console.log('Total row found:', row.filter(Boolean).join(' | '));
    }
  }

  console.log(`IB18 Total holdings: ${count}, Sum Value (Lacs): ${sumVal.toFixed(2)}, Sum Weight: ${sumWeight.toFixed(4)}%`);
}

async function checkBarodaSchemes() {
  console.log('\n--- AUDITING ALL BARODA SCHEMES IN DB ---');
  const amc = await prisma.amc.findUnique({ where: { code: 'baroda-bnp-paribas-mf' } });
  const schemes = await prisma.mutualFund.findMany({
    where: { amcId: amc.id },
    select: { id: true, schemeCode: true, schemeName: true, planType: true, optionType: true, portfolioStatus: true }
  });
  console.log(`Total Baroda schemes in DB: ${schemes.length}`);
  const largeMid = schemes.filter(s => s.schemeName.toLowerCase().includes('large') || s.schemeName.toLowerCase().includes('mid'));
  console.log('Baroda Large/Mid matches in DB:', largeMid);
}

async function checkMonarch() {
  console.log('\n--- AUDITING MONARCH SCHEMES IN DB ---');
  const amc = await prisma.amc.findUnique({ where: { code: 'monarch-mf' } });
  const schemes = await prisma.mutualFund.findMany({
    where: { amcId: amc.id },
    select: { id: true, schemeCode: true, schemeName: true, planType: true, optionType: true, portfolioStatus: true, aumCrores: true }
  });
  console.log('Monarch schemes in DB:', schemes);
}

async function checkGrowwEv() {
  console.log('\n--- AUDITING GROWW EV IN DB ---');
  const amc = await prisma.amc.findUnique({ where: { code: 'groww-mf' } });
  const schemes = await prisma.mutualFund.findMany({
    where: {
      amcId: amc.id,
      schemeName: { contains: 'EV', mode: 'insensitive' }
    },
    select: { id: true, schemeCode: true, schemeName: true, planType: true, optionType: true, portfolioStatus: true, aumCrores: true }
  });
  console.log('Groww EV schemes in DB:', schemes);
}

async function main() {
  await checkGrowwTotalMarket();
  await checkBarodaSchemes();
  await checkMonarch();
  await checkGrowwEv();
}

main().catch(console.error).finally(() => prisma.$disconnect());
