const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const xlsx = require('xlsx');
const path = require('path');

const dir = path.join(__dirname, '../data/verified-disclosures');

async function testMatching() {
  console.log('=== Testing AMC Scheme Name Matching with mutual_funds ===');

  const amcs = await prisma.amc.findMany();
  for (const amc of amcs) {
    const totalFunds = await prisma.mutualFund.count({ where: { amcId: amc.id } });
    const directGrowthFunds = await prisma.mutualFund.count({
      where: {
        amcId: amc.id,
        planType: { contains: 'Direct', mode: 'insensitive' },
        optionType: { contains: 'Growth', mode: 'insensitive' },
      }
    });
    if (totalFunds > 100 || directGrowthFunds > 0) {
      console.log(`AMC ${amc.name} (code: ${amc.code}): Total ${totalFunds} schemes, Direct Growth: ${directGrowthFunds}`);
    }
  }

  await prisma.$disconnect();
}

testMatching().catch(console.error);
