const fs = require('fs');
const path = require('path');
const xlsx = require('../backend/node_modules/xlsx');
const { PrismaClient } = require('../backend/node_modules/@prisma/client');
const prisma = new PrismaClient();

async function checkTataSuspicious() {
  const codes = ['150693', '152837'];
  console.log('--- DB Records for 150693 and 152837 ---');
  for (const c of codes) {
    const fund = await prisma.mutualFund.findUnique({
      where: { schemeCode: c },
      include: { amc: true }
    });
    console.log(c, ':', fund ? {
      schemeName: fund.schemeName,
      benchmark: fund.benchmark,
      category: fund.category,
      isin: fund.isin,
      amc: fund.amc ? fund.amc.name : null
    } : 'NOT FOUND');
  }

  // Check 71_tata_all_schemes_2024_09.xlsx
  console.log('\n--- Checking 71_tata_all_schemes_2024_09.xlsx ---');
  const wbPath = path.resolve('backend/data/verified-disclosures/71_tata_all_schemes_2024_09.xlsx');
  const wb = xlsx.readFile(wbPath);
  console.log('Sheets in Tata WB:', wb.SheetNames);
  
  const sheet = wb.Sheets['Tata Scheme Risk o Meter'];
  if (sheet) {
    const data = xlsx.utils.sheet_to_json(sheet, { header: 1 });
    console.log('Total rows in Tata Scheme Risk o Meter:', data.length);
    console.log('Row 1 (Header sample):', data[0] ? data[0].slice(0, 10) : 'none');
    console.log('Row 2:', data[1] ? data[1].slice(0, 10) : 'none');
    console.log('Row 3:', data[2] ? data[2].slice(0, 10) : 'none');
    console.log('Row 4:', data[3] ? data[3].slice(0, 10) : 'none');
    
    // Search for 150693 and 152837 or their names
    for (let r = 0; r < data.length; r++) {
      const row = data[r];
      if (!row) continue;
      const str = JSON.stringify(row);
      if (str.includes('150693') || str.includes('152837') || str.includes('CRISIL-IBX') || str.includes('Alpha 30') || str.includes('2026 INDEX FUND')) {
        console.log(`Matched at Row ${r+1}:`, row.slice(0, 8));
      }
    }
  }

  // Also check NAVAll.txt for launch / allotment dates
  console.log('\n--- Checking NAVAll.txt ---');
  const navPath = path.resolve('backend/data/verified-disclosures/NAVAll.txt');
  if (fs.existsSync(navPath)) {
    const navContent = fs.readFileSync(navPath, 'utf8');
    for (const c of codes) {
      const regex = new RegExp(`^${c};.*$`, 'm');
      const match = navContent.match(regex);
      console.log(`NAVAll match for ${c}:`, match ? match[0] : 'NOT FOUND');
    }
  }

  await prisma.$disconnect();
}

checkTataSuspicious().catch(err => {
  console.error(err);
  process.exit(1);
});
