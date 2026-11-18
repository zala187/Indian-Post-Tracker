const path = require('path');
const xlsx = require('xlsx');
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function checkK5() {
  const filePath = path.resolve(__dirname, '../data/verified-disclosures/NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls');
  const wb = xlsx.readFile(filePath);
  
  console.log('Sheet K5 exists?', !!wb.Sheets['K5']);
  if (!wb.Sheets['K5']) return;

  const ws = wb.Sheets['K5'];
  const rows = xlsx.utils.sheet_to_json(ws, { header: 1 });
  console.log(`Sheet K5 row count: ${rows.length}`);
  for (let i = 0; i < Math.min(25, rows.length); i++) {
    if (rows[i] && rows[i].length > 0) {
      console.log(`Row ${i}:`, rows[i].filter(x => x !== undefined && x !== null && x !== ''));
    }
  }

  // Check scheme 118691 in DB
  const fund = await prisma.mutualFund.findUnique({
    where: { schemeCode: '118691' },
    include: { amc: true, holdings: true }
  });
  console.log('Fund 118691 in DB:', fund ? {
    id: fund.id,
    schemeCode: fund.schemeCode,
    schemeName: fund.schemeName,
    amc: fund.amc.name,
    portfolioStatus: fund.portfolioStatus,
    aumCrores: fund.aumCrores,
    holdingsCount: fund.holdings.length
  } : 'NOT FOUND');

  await prisma.$disconnect();
}

checkK5().catch(console.error);
