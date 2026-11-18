const { PrismaClient } = require('@prisma/client');
const xlsx = require('xlsx');
const path = require('path');

const prisma = new PrismaClient();

async function checkCandidates() {
  console.log('--- RECHECKING THE 3 POTENTIALLY ELIGIBLE CANDIDATES ---');

  // Candidate A: Baroda BNP Paribas Large and Mid Cap Fund
  console.log('\n[A] Baroda BNP Paribas Large and Mid Cap Fund (Code: 148474)');
  const barodaFund = await prisma.mutualFund.findUnique({
    where: { schemeCode: '148474' },
    include: { amc: true }
  });
  console.log('Baroda DB Fund:', barodaFund ? { id: barodaFund.id, code: barodaFund.schemeCode, name: barodaFund.schemeName, plan: barodaFund.planType, opt: barodaFund.optionType, aum: barodaFund.aumCrores, status: barodaFund.portfolioStatus } : 'NOT FOUND');

  // Check Sheet YR54 holdings count & weights
  const barodaWb = xlsx.readFile(path.resolve(__dirname, '../data/verified-disclosures/69_baroda_bnpparibas_2024_09.xls'));
  const yr54 = barodaWb.Sheets['YR54'];
  const yr54Rows = xlsx.utils.sheet_to_json(yr54, { header: 1, raw: false });
  console.log('YR54 Preamble:', yr54Rows[0]?.join(' | '), yr54Rows[2]?.join(' | '));

  let barodaHoldings = [];
  for (let r = 6; r <= 76; r++) {
    const row = yr54Rows[r];
    if (!row || row.length === 0) continue;
    if (row[3] && String(row[3]).startsWith('IN')) {
      barodaHoldings.push({ isin: row[3], name: row[1], qty: row[5], valLakhs: row[6], wt: row[7], row: r + 1 });
    } else if (row[1] && (row[1].includes('Net Receivables') || row[1].includes('TREPS') || row[1].includes('Clearing Corporation'))) {
      barodaHoldings.push({ isin: 'CASH', name: row[1], valLakhs: row[6] || row[5] || row[4], wt: row[7] || row[6] || row[5], row: r + 1 });
    }
  }
  console.log(`Baroda YR54 parsed holdings: ${barodaHoldings.length}`);
  console.log('Baroda first 2:', barodaHoldings.slice(0, 2));
  console.log('Baroda last 2:', barodaHoldings.slice(-2));

  // Candidate B: Monarch Overnight Fund
  console.log('\n[B] Monarch Overnight Fund (Code: 154706)');
  const monarchFund = await prisma.mutualFund.findUnique({
    where: { schemeCode: '154706' },
    include: { amc: true }
  });
  console.log('Monarch DB Fund:', monarchFund ? { id: monarchFund.id, code: monarchFund.schemeCode, name: monarchFund.schemeName, aum: monarchFund.aumCrores, status: monarchFund.portfolioStatus } : 'NOT FOUND');

  // Candidate C: Groww EV ETF FOF
  console.log('\n[C] Groww Nifty EV & New Age Automotive ETF FOF (Code: 152771)');
  const growwFund = await prisma.mutualFund.findUnique({
    where: { schemeCode: '152771' },
    include: { amc: true }
  });
  console.log('Groww EV DB Fund:', growwFund ? { id: growwFund.id, code: growwFund.schemeCode, name: growwFund.schemeName, aum: growwFund.aumCrores, status: growwFund.portfolioStatus } : 'NOT FOUND');
}

checkCandidates().catch(console.error).finally(() => prisma.$disconnect());
