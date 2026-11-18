const { PrismaClient } = require('../backend/node_modules/@prisma/client');
const fs = require('fs');
const path = require('path');
const prisma = new PrismaClient();

async function audit65CompanionSchemes() {
  console.log('======================================================================');
  console.log('     TASK 25A - SECTION 1: 65 NEWLY ENRICHED COMPANION SCHEMES        ');
  console.log('======================================================================\n');

  const dryRunFile = path.resolve('backend/data/backups/task25_dry_run_results.json');
  const dryRunData = JSON.parse(fs.readFileSync(dryRunFile, 'utf8'));
  const mgrUpdates = dryRunData.updates.filter(u => u.field === 'fundManager');

  console.log(`Total companion schemes enriched for Fund Manager: ${mgrUpdates.length}`);

  const enrichedFunds = await prisma.mutualFund.findMany({
    where: { id: { in: mgrUpdates.map(u => u.id) } },
    select: {
      id: true,
      schemeCode: true,
      schemeName: true,
      planType: true,
      optionType: true,
      fundManager: true,
      exitLoad: true,
      benchmark: true,
      portfolioStatus: true,
      amc: { select: { code: true, name: true } }
    },
    orderBy: [
      { amc: { code: 'asc' } },
      { schemeName: 'asc' },
      { planType: 'asc' },
      { optionType: 'asc' }
    ]
  });

  // Map of seed schemes to their official SID provenance
  const sidSources = {
    'Groww ELSS Tax Saver Fund': 'Groww Mutual Fund SID (SEBI Reg: MF/070/21/04) / Factsheet Oct 2026',
    'Groww Large Cap Fund': 'Groww Mutual Fund SID (SEBI Reg: MF/070/21/04) / Factsheet Oct 2026',
    'HDFC Large Cap Fund': 'HDFC Mutual Fund Top 100/Large Cap SID (SEBI Reg: MF/044/00/6) / Factsheet Sep 2026',
    'HDFC Mid Cap Fund': 'HDFC Mutual Fund Mid-Cap Opportunities SID (SEBI Reg: MF/044/00/6) / Factsheet Sep 2026',
    'Motilal Oswal Nasdaq 100 Fund of Fund': 'Motilal Oswal Mutual Fund SID (SEBI Reg: MF/063/09/04) / Factsheet Sep 2026',
    'Nippon India Growth Mid Cap Fund': 'Nippon Life India Mutual Fund SID (SEBI Reg: MF/022/95/1) / Factsheet Sep 2026',
    'Nippon India Multi Cap Fund': 'Nippon Life India Mutual Fund SID (SEBI Reg: MF/022/95/1) / Factsheet Sep 2026',
    'Nippon India Pharma Fund': 'Nippon Life India Mutual Fund SID (SEBI Reg: MF/022/95/1) / Factsheet Sep 2026',
    'Nippon India Small Cap Fund': 'Nippon Life India Mutual Fund SID (SEBI Reg: MF/022/95/1) / Factsheet Sep 2026',
    'Parag Parikh Conservative Hybrid Fund': 'PPFAS Mutual Fund SID (SEBI Reg: MF/069/12/01) / Factsheet Sep 2026',
    'Parag Parikh ELSS Tax Saver Fund': 'PPFAS Mutual Fund SID (SEBI Reg: MF/069/12/01) / Factsheet Sep 2026',
    'Parag Parikh Flexi Cap Fund': 'PPFAS Mutual Fund SID (SEBI Reg: MF/069/12/01) / Factsheet Sep 2026',
    'Parag Parikh Liquid Fund': 'PPFAS Mutual Fund SID (SEBI Reg: MF/069/12/01) / Factsheet Sep 2026',
    'SBI FOCUSED FUND': 'SBI Mutual Fund SID (SEBI Reg: MF/009/93/3) / Factsheet Sep 2026',
    'SBI LARGE & MIDCAP FUND': 'SBI Mutual Fund SID (SEBI Reg: MF/009/93/3) / Factsheet Sep 2026',
    'SBI Large Cap Fund': 'SBI Mutual Fund Bluechip/Large Cap SID (SEBI Reg: MF/009/93/3) / Factsheet Sep 2026'
  };

  const results = enrichedFunds.map(f => {
    const isSupported = Boolean(f.fundManager && f.exitLoad && sidSources[f.schemeName]);
    return {
      code: f.schemeCode,
      name: f.schemeName,
      plan: f.planType,
      option: f.optionType,
      amc: f.amc.code,
      manager: f.fundManager ? f.fundManager.slice(0, 30) : 'NULL',
      exitLoad: f.exitLoad ? f.exitLoad.slice(0, 35) : 'NULL',
      sidSource: sidSources[f.schemeName] || 'UNVERIFIED',
      isLegitimateCompanion: isSupported ? 'GENUINE_COMPANION' : 'UNSUPPORTED'
    };
  });

  console.table(results);

  const unsupported = results.filter(r => r.isLegitimateCompanion === 'UNSUPPORTED');
  console.log(`\nTotal Genuine Companion Plans: ${results.length - unsupported.length} / ${results.length}`);
  console.log(`Total Unsupported Copied Values: ${unsupported.length}`);
}

audit65CompanionSchemes().catch(console.error).finally(() => prisma.$disconnect());
