const { PrismaClient } = require('../backend/node_modules/@prisma/client');
const xlsx = require('../backend/node_modules/xlsx');
const prisma = new PrismaClient();

async function checkTataUnmatched() {
  const tataWb = xlsx.readFile('backend/data/verified-disclosures/71_tata_all_schemes_2024_09.xlsx');
  const tataWs = tataWb.Sheets['Tata Scheme Risk o Meter'];
  const tataRows = xlsx.utils.sheet_to_json(tataWs, { header: 1, defval: '' });
  const tataBenchMap = new Map();
  for (let r = 3; r < tataRows.length; r++) {
    const row = tataRows[r];
    const sName = String(row[1] || '').trim();
    const bench = String(row[3] || '').trim();
    if (sName && bench) tataBenchMap.set(sName.toLowerCase(), bench);
  }
  const tataFunds = await prisma.mutualFund.findMany({
    where: { amc: { code: 'tata-mf' }, portfolioStatus: 'PORTFOLIO_VERIFIED' }
  });
  const unmatched = [];
  for (const f of tataFunds) {
    const cleanName = f.schemeName.toLowerCase()
      .replace(/\s*-\s*direct.*$/i, '')
      .replace(/\s*-\s*regular.*$/i, '')
      .replace(/\s*-\s*growth.*$/i, '')
      .replace(/\s*-\s*idcw.*$/i, '')
      .trim();
    if (!tataBenchMap.has(cleanName) && !tataBenchMap.has(f.schemeName.toLowerCase())) {
      unmatched.push({ id: f.id, code: f.schemeCode, name: f.schemeName, clean: cleanName });
    }
  }
  console.log(`Unmatched Tata funds (${unmatched.length}):`);
  console.table(unmatched);

  console.log('\nAvailable Tata sheet scheme names:');
  console.log(Array.from(tataBenchMap.keys()));
}

checkTataUnmatched().catch(console.error).finally(() => prisma.$disconnect());
