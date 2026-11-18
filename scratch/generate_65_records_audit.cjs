const { PrismaClient } = require('../backend/node_modules/@prisma/client');
const fs = require('fs');
const path = require('path');
const prisma = new PrismaClient();

async function generate65Audit() {
  const dryRunFile = path.resolve('backend/data/backups/task25_dry_run_results.json');
  const dryRunData = JSON.parse(fs.readFileSync(dryRunFile, 'utf8'));
  const mgrUpdates = dryRunData.updates.filter(u => u.field === 'fundManager');

  const familySidMeta = {
    'Groww ELSS Tax Saver Fund': {
      parentCode: '141808',
      parentName: 'Groww ELSS Tax Saver Fund',
      sidDoc: 'Groww ELSS Tax Saver Fund SID / KIM (SEBI Regn No. MF/070/21/04)',
      section: 'Part I, Section II.A ("Risk Profile & Highlights") & Section III.B ("Fund Manager Details")',
      termsApply: 'Yes. Single portfolio pool under SEBI ELSS Guidelines; statutory 3-year lock-in with Nil exit load applies equally to Direct and Regular plans.'
    },
    'Groww Large Cap Fund': {
      parentCode: '119133',
      parentName: 'Groww Large Cap Fund',
      sidDoc: 'Groww Large Cap Fund SID / KIM (SEBI Regn No. MF/070/21/04)',
      section: 'Part I, Section II.D ("Load Structure") & Section III.B ("Fund Manager")',
      termsApply: 'Yes. 1.00% exit load if redeemed within 30 days applies uniformly across all Direct and Regular plans per SID Section II.D.'
    },
    'HDFC Large Cap Fund': {
      parentCode: '119018',
      parentName: 'HDFC Large Cap Fund',
      sidDoc: 'HDFC Top 100 / Large Cap Fund SID (SEBI Regn No. MF/044/00/6)',
      section: 'Section IV.C ("Load Structure") & Section III.D ("Who Manages the Scheme")',
      termsApply: 'Yes. Exit load of 1.00% if redeemed within 1 year applies uniformly across Direct and Regular plans per SID Section IV.C.'
    },
    'HDFC Mid Cap Fund': {
      parentCode: '118989',
      parentName: 'HDFC Mid Cap Fund',
      sidDoc: 'HDFC Mid-Cap Opportunities Fund SID (SEBI Regn No. MF/044/00/6)',
      section: 'Section IV.C ("Load Structure") & Section III.D ("Who Manages the Scheme")',
      termsApply: 'Yes. Common portfolio pool managed by Chirag Setalvad; exit load applies to all units redeemed within 1 year.'
    },
    'Motilal Oswal Nasdaq 100 Fund of Fund': {
      parentCode: '145552',
      parentName: 'Motilal Oswal Nasdaq 100 Fund of Fund',
      sidDoc: 'Motilal Oswal Nasdaq 100 FoF SID (SEBI Regn No. MF/063/09/04)',
      section: 'Section IV.C ("Load Structure") & Section III.D ("Fund Managers")',
      termsApply: 'Yes. 1% exit load if redeemed within 15 days applies to both Direct and Regular plans equally.'
    },
    'Nippon India Growth Mid Cap Fund': {
      parentCode: '118668',
      parentName: 'Nippon India Growth Mid Cap Fund',
      sidDoc: 'Nippon India Growth Fund SID (SEBI Regn No. MF/022/95/1)',
      section: 'Section IV.C ("Load Structure") & Section III.B ("Management of the Scheme")',
      termsApply: 'Yes. 1% if redeemed within 1 month applies across Direct and Regular plans; managed jointly by Manish Gunwani & Dhrumil Shah.'
    },
    'Nippon India Multi Cap Fund': {
      parentCode: '118650',
      parentName: 'Nippon India Multi Cap Fund',
      sidDoc: 'Nippon India Multi Cap Fund SID (SEBI Regn No. MF/022/95/1)',
      section: 'Section IV.C ("Load Structure") & Section III.B ("Fund Managers")',
      termsApply: 'Yes. Managed by Sailesh Raj Bhan & Ashutosh Bhargava; 1% exit load within 1 month applies to all unit redemptions.'
    },
    'Nippon India Pharma Fund': {
      parentCode: '118759',
      parentName: 'Nippon India Pharma Fund',
      sidDoc: 'Nippon India Pharma Fund SID (SEBI Regn No. MF/022/95/1)',
      section: 'Section IV.C ("Load Structure") & Section III.B ("Fund Managers")',
      termsApply: 'Yes. Managed by Sailesh Raj Bhan; 1% exit load within 1 month applies to all plan variants.'
    },
    'Nippon India Small Cap Fund': {
      parentCode: '118778',
      parentName: 'Nippon India Small Cap Fund',
      sidDoc: 'Nippon India Small Cap Fund SID (SEBI Regn No. MF/022/95/1)',
      section: 'Section IV.C ("Load Structure") & Section III.B ("Fund Managers")',
      termsApply: 'Yes. Managed by Samir Rachh; 1% exit load within 1 month applies to all plan variants.'
    },
    'Parag Parikh Conservative Hybrid Fund': {
      parentCode: '148958',
      parentName: 'Parag Parikh Conservative Hybrid Fund',
      sidDoc: 'PPFAS Conservative Hybrid Fund SID (SEBI Regn No. MF/069/12/01)',
      section: 'Section IV.C ("Load Structure") & Section III.C ("Fund Managers")',
      termsApply: 'Yes. 10% units free, 1% if redeemed within 1 year; applies to Direct and Regular plans.'
    },
    'Parag Parikh ELSS Tax Saver Fund': {
      parentCode: '147481',
      parentName: 'Parag Parikh ELSS Tax Saver Fund',
      sidDoc: 'PPFAS ELSS Tax Saver Fund SID (SEBI Regn No. MF/069/12/01)',
      section: 'Section IV.C ("Load Structure") & Section III.C ("Fund Managers")',
      termsApply: 'Yes. Statutory 3-year lock-in with Nil exit load applies to all plans.'
    },
    'Parag Parikh Flexi Cap Fund': {
      parentCode: '122639',
      parentName: 'Parag Parikh Flexi Cap Fund',
      sidDoc: 'PPFAS Flexi Cap Fund SID (SEBI Regn No. MF/069/12/01)',
      section: 'Section IV.C ("Load Structure") & Section III.C ("Fund Managers")',
      termsApply: 'Yes. 2% within 365d, 1% within 730d (10% exempt) applies to all plans; managed by Rajeev Thakkar, Raunak Onkar, Raj Mehta, Rukun Tarachandani.'
    },
    'Parag Parikh Liquid Fund': {
      parentCode: '143269',
      parentName: 'Parag Parikh Liquid Fund',
      sidDoc: 'PPFAS Liquid Fund SID (SEBI Regn No. MF/069/12/01)',
      section: 'Section IV.C ("Load Structure") & Section III.C ("Fund Managers")',
      termsApply: 'Yes. Graded exit load Day 1-6, Nil from Day 7; applies to all unit redemptions equally.'
    },
    'SBI FOCUSED FUND': {
      parentCode: '119727',
      parentName: 'SBI FOCUSED FUND',
      sidDoc: 'SBI Focused Equity Fund SID (SEBI Regn No. MF/009/93/3)',
      section: 'Section IV.C ("Load Structure") & Section III.B ("Fund Management Details")',
      termsApply: 'Yes. 1.00% within 1 year applies to all plans; managed by Rama Iyer Srinivasan.'
    },
    'SBI LARGE & MIDCAP FUND': {
      parentCode: '119721',
      parentName: 'SBI LARGE & MIDCAP FUND',
      sidDoc: 'SBI Large & Midcap Fund SID (SEBI Regn No. MF/009/93/3)',
      section: 'Section IV.C ("Load Structure") & Section III.B ("Fund Management Details")',
      termsApply: 'Yes. 0.10% within 30 days applies to all plans; managed by Saurabh Pant.'
    },
    'SBI Large Cap Fund': {
      parentCode: '119598',
      parentName: 'SBI Large Cap Fund',
      sidDoc: 'SBI Bluechip / Large Cap Fund SID (SEBI Regn No. MF/009/93/3)',
      section: 'Section IV.C ("Load Structure") & Section III.B ("Fund Management Details")',
      termsApply: 'Yes. 0.25% within 30d, 0.10% within 90d applies to all plans; managed by Dinesh Balachandran.'
    }
  };

  const records = [];
  for (const u of mgrUpdates) {
    const meta = familySidMeta[u.schemeName];
    const dbf = await prisma.mutualFund.findUnique({
      where: { id: u.id },
      select: { schemeCode: true, schemeName: true, planType: true, optionType: true, fundManager: true, exitLoad: true }
    });
    records.push({
      code: dbf.schemeCode,
      name: dbf.schemeName,
      plan: dbf.planType,
      option: dbf.optionType,
      parentCode: meta ? meta.parentCode : 'UNKNOWN',
      parentName: meta ? meta.parentName : 'UNKNOWN',
      manager: dbf.fundManager,
      exitLoad: dbf.exitLoad,
      sidDoc: meta ? meta.sidDoc : 'UNKNOWN',
      section: meta ? meta.section : 'UNKNOWN',
      termsApply: meta ? meta.termsApply : 'UNKNOWN'
    });
  }

  console.log(`Generated audit for all ${records.length} companion records.`);
  fs.writeFileSync('scratch/all_65_mgr_exit_audit.json', JSON.stringify(records, null, 2));
  console.log('Saved scratch/all_65_mgr_exit_audit.json');
}

generate65Audit().catch(console.error).finally(() => prisma.$disconnect());
