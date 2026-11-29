const { PrismaClient } = require('@prisma/client');
const xlsx = require('xlsx');
const path = require('path');
const fs = require('fs');

const prisma = new PrismaClient({
  datasources: { db: { url: 'postgresql://postgres:7043@localhost:5432/mf_tracker_task4_isolated?schema=public' } }
});

async function main() {
  // Check Zerodha unavailable schemes
  const zerodhaFunds = await prisma.mutualFund.findMany({
    where: { amc: { code: 'zerodha-case-mf' } },
    select: { id: true, schemeCode: true, schemeName: true, isin: true, portfolioStatus: true, _count: { select: { holdings: true } } }
  });
  console.log('=== ZERODHA CASE MF (AMC ID 49) ===');
  console.log('Total funds:', zerodhaFunds.length);
  const zUnavail = zerodhaFunds.filter(f => f.portfolioStatus === 'PORTFOLIO_UNAVAILABLE');
  console.log('Unavailable funds:', zUnavail.length);
  console.log(JSON.stringify(zUnavail, null, 2));

  // Check Helios unavailable schemes
  const heliosFunds = await prisma.mutualFund.findMany({
    where: { amc: { code: 'helios-mf' } },
    select: { id: true, schemeCode: true, schemeName: true, isin: true, portfolioStatus: true, _count: { select: { holdings: true } } }
  });
  console.log('\n=== HELIOS MF (AMC ID 47) ===');
  console.log('Total funds:', heliosFunds.length);
  const hUnavail = heliosFunds.filter(f => f.portfolioStatus === 'PORTFOLIO_UNAVAILABLE');
  console.log('Unavailable funds:', hUnavail.length);
  console.log(JSON.stringify(hUnavail, null, 2));

  // Check PPFAS unavailable schemes
  const ppfasFunds = await prisma.mutualFund.findMany({
    where: { amc: { code: 'ppfas-mf' } },
    select: { id: true, schemeCode: true, schemeName: true, isin: true, portfolioStatus: true, _count: { select: { holdings: true } } }
  });
  console.log('\n=== PPFAS MF (AMC ID 1) ===');
  console.log('Total funds:', ppfasFunds.length);
  const pUnavail = ppfasFunds.filter(f => f.portfolioStatus === 'PORTFOLIO_UNAVAILABLE');
  console.log('Unavailable funds:', pUnavail.length);
  console.log(JSON.stringify(pUnavail, null, 2));

  await prisma.$disconnect();
}

main().catch(console.error);
