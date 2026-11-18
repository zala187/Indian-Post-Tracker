const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function checkCodes() {
  const codes = ['143269', '147171', '148970', '119727', '119707', '147481', '148958', '119721'];
  const funds = await prisma.mutualFund.findMany({
    where: { schemeCode: { in: codes } },
    include: { amc: true },
  });

  console.log('=== DATABASE RECORDS FOR CANDIDATE CODES ===\n');
  funds.forEach(f => {
    console.log(`Code ${f.schemeCode}: ${f.schemeName} | ${f.planType} | ${f.optionType} | ISIN: ${f.isin} | Category: ${f.category} | AMC: ${f.amc.name}`);
  });

  const missing = codes.filter(c => !funds.some(f => f.schemeCode === c));
  console.log('\nCodes not in database:', missing);
}

checkCodes().finally(() => prisma.$disconnect());
