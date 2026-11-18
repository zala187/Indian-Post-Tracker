const { PrismaClient } = require('../backend/node_modules/@prisma/client');
const prisma = new PrismaClient();
const { AMC_STATUTORY_REGISTRY } = require('../backend/src/scraper/sourceRegistry.js');

async function compileAuditData() {
  const amcs = await prisma.amc.findMany({
    include: {
      mutualFunds: {
        select: {
          id: true,
          schemeCode: true,
          schemeName: true,
          category: true,
          planType: true,
          optionType: true,
          isin: true,
          portfolioStatus: true,
        }
      }
    }
  });

  const remainingAmcsData = [];
  const verifiedAmcsData = [];

  for (const amc of amcs) {
    const verified = amc.mutualFunds.filter(f => f.portfolioStatus === 'PORTFOLIO_VERIFIED');
    const unverified = amc.mutualFunds.filter(f => f.portfolioStatus !== 'PORTFOLIO_VERIFIED');
    const registryInfo = AMC_STATUTORY_REGISTRY[amc.code] || {};

    const catCounts = {};
    for (const f of unverified) {
      // Simplify category
      let cat = 'Other';
      if ((f.category || '').toLowerCase().includes('equity')) cat = 'Equity';
      else if ((f.category || '').toLowerCase().includes('debt') || (f.category || '').toLowerCase().includes('income')) cat = 'Debt';
      else if ((f.category || '').toLowerCase().includes('hybrid')) cat = 'Hybrid';
      else if ((f.category || '').toLowerCase().includes('etf') || (f.category || '').toLowerCase().includes('index')) cat = 'ETF/Index';
      else if ((f.category || '').toLowerCase().includes('fof') || (f.category || '').toLowerCase().includes('fund of fund')) cat = 'FoF';
      catCounts[cat] = (catCounts[cat] || 0) + 1;
    }

    const item = {
      code: amc.code,
      name: amc.name,
      total: amc.mutualFunds.length,
      verifiedCount: verified.length,
      unverifiedCount: unverified.length,
      portalUrl: registryInfo.portalUrl || 'N/A',
      disclosureUrl: registryInfo.disclosureUrl || 'N/A',
      format: registryInfo.format || 'unknown',
      status: registryInfo.status || 'UNCONFIGURED',
      catCounts,
      samples: unverified.slice(0, 3).map(f => ({
        code: f.schemeCode,
        name: f.schemeName,
        plan: f.planType,
        opt: f.optionType,
        cat: f.category,
        isin: f.isin
      }))
    };

    if (verified.length > 0) {
      verifiedAmcsData.push(item);
    } else {
      remainingAmcsData.push(item);
    }
  }

  // Sort remaining AMCs descending by unverifiedCount
  remainingAmcsData.sort((a, b) => b.unverifiedCount - a.unverifiedCount);
  verifiedAmcsData.sort((a, b) => b.unverifiedCount - a.unverifiedCount);

  const fs = require('fs');
  const path = require('path');
  fs.writeFileSync(
    path.resolve(__dirname, 'task24_audit_data.json'),
    JSON.stringify({
      totalRemainingAmcs: remainingAmcsData.length,
      remainingAmcs: remainingAmcsData,
      verifiedAmcs: verifiedAmcsData
    }, null, 2),
    'utf8'
  );
  console.log('Successfully wrote scratch/task24_audit_data.json');

  await prisma.$disconnect();
}

compileAuditData().catch(console.error);
