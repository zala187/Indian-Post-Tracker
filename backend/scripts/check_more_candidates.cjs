const xlsx = require('xlsx');
const { PrismaClient } = require('@prisma/client');

const TEST_DB_URL = 'postgresql://postgres:7043@localhost:5432/mf_tracker_task4_isolated?schema=public';
const prisma = new PrismaClient({ datasources: { db: { url: TEST_DB_URL } } });

async function checkCandidates() {
  // 1. Check Monarch
  const monarch = await prisma.amc.findMany({ where: { name: { contains: 'Monarch', mode: 'insensitive' } } });
  console.log('Monarch AMC in DB:', monarch);

  // 2. Check SBI Large & Midcap Fund
  const sbiLmc = await prisma.mutualFund.findMany({
    where: { amcId: 4, schemeName: { contains: 'Large & Mid', mode: 'insensitive' } },
    select: { id: true, schemeCode: true, schemeName: true, planType: true, optionType: true, portfolioStatus: true }
  });
  console.log('\nSBI Large & Midcap Schemes in DB:', sbiLmc);

  // 3. Check Baroda BNP Paribas unavailable schemes
  const barodaUnav = await prisma.mutualFund.findMany({
    where: { amcId: 34, portfolioStatus: 'PORTFOLIO_UNAVAILABLE' },
    select: { id: true, schemeCode: true, schemeName: true, planType: true, optionType: true, portfolioStatus: true }
  });
  console.log('\nBaroda BNP Paribas Unavailable Schemes:', barodaUnav);

  // 4. Check Nippon unavailable schemes (sample)
  const nipponUnav = await prisma.mutualFund.findMany({
    where: { amcId: 3, portfolioStatus: 'PORTFOLIO_UNAVAILABLE' },
    select: { id: true, schemeCode: true, schemeName: true, planType: true, optionType: true, portfolioStatus: true },
    take: 10
  });
  console.log('\nNippon Unavailable Schemes (first 10):', nipponUnav);

  await prisma.$disconnect();
}

checkCandidates().catch(console.error);
