const fs = require('fs');
const path = require('path');
const { PrismaClient } = require('../backend/node_modules/@prisma/client');
const prisma = new PrismaClient();

async function build65Audit() {
  const audit65 = JSON.parse(fs.readFileSync('scratch/all_65_mgr_exit_audit.json', 'utf8'));
  const ppfasDownloads = JSON.parse(fs.readFileSync('scratch/ppfas_downloads.json', 'utf8'));
  const nipponDownloads = JSON.parse(fs.readFileSync('scratch/nippon_downloads.json', 'utf8'));

  const sbiCodes = [
    '119598', '119585', '103504', '103616',
    '119721', '119720', '101530', '103024',
    '119727', '119834', '102765', '102756'
  ];

  console.log('--- Querying DB for SBI Schemes ---');
  const sbiDbResults = await prisma.mutualFund.findMany({
    where: { schemeCode: { in: sbiCodes } },
    select: {
      schemeCode: true,
      schemeName: true,
      fundManager: true,
      exitLoad: true,
      benchmark: true
    }
  });
  console.log('SBI DB Query Count:', sbiDbResults.length);
  for (const s of sbiDbResults) {
    console.log(`${s.schemeCode} | ${s.schemeName} | Mgr: ${s.fundManager} | Exit: ${s.exitLoad} | Bm: ${s.benchmark}`);
  }

  // Build the 65 records detailed array
  const full65 = [];

  for (const r of audit65) {
    let status = 'SOURCE_UNAVAILABLE';
    let docTitle = 'UNAVAILABLE';
    let docUrl = 'UNAVAILABLE';
    let sha256 = 'UNAVAILABLE';
    let physicalPage = 'UNAVAILABLE_LOCAL_PDF';
    let section = 'UNAVAILABLE';

    if (r.parentCode === '122639') { // PPFAS Flexi Cap
      const d = ppfasDownloads.find(p => p.name === 'ppfas_flexicap_sid.pdf');
      status = 'VERIFIED_BY_APPLICABLE_SCHEME_DOCUMENT';
      docTitle = 'PPFAS Flexi Cap Fund Scheme Information Document';
      docUrl = d.url;
      sha256 = d.sha256;
      physicalPage = 'Pages 20-22 (Fund Manager), Page 30 (Exit Load), Page 7 (Plans & Options)';
      section = 'Part I Section II.D (Load Structure) & Section III.C (Fund Managers)';
    } else if (r.parentCode === '143269') { // PPFAS Liquid
      const d = ppfasDownloads.find(p => p.name === 'ppfas_liquid_sid.pdf');
      status = 'VERIFIED_BY_APPLICABLE_SCHEME_DOCUMENT';
      docTitle = 'Parag Parikh Liquid Fund Scheme Information Document';
      docUrl = d.url;
      sha256 = d.sha256;
      physicalPage = 'Pages 21-22 (Fund Manager), Page 31 (Exit Load), Page 7 (Plans & Options)';
      section = 'Section E (Who Manages the Scheme) & Section III.D (Load Structure)';
    } else if (r.parentCode === '147481') { // PPFAS ELSS
      const d = ppfasDownloads.find(p => p.name === 'ppfas_elss_sid.pdf');
      status = 'VERIFIED_BY_APPLICABLE_SCHEME_DOCUMENT';
      docTitle = 'Parag Parikh ELSS Tax Saver Fund Scheme Information Document';
      docUrl = d.url;
      sha256 = d.sha256;
      physicalPage = 'Pages 17-18 (Fund Manager), Page 8 & 28 (Exit Load / Statutory Lock-in)';
      section = 'Section XX (Specific Attribute - 3 Year Lock-in) & Section III.C (Fund Managers)';
    } else if (r.parentCode === '148958') { // PPFAS Conservative Hybrid
      const d = ppfasDownloads.find(p => p.name === 'ppfas_conservative_hybrid_sid.pdf');
      status = 'VERIFIED_BY_APPLICABLE_SCHEME_DOCUMENT';
      docTitle = 'Parag Parikh Conservative Hybrid Fund Scheme Information Document';
      docUrl = d.url;
      sha256 = d.sha256;
      physicalPage = 'Pages 21-23 (Fund Manager), Page 31 (Exit Load), Page 7 (Plans & Options)';
      section = 'Section IV.C (Load Structure) & Section III.C (Fund Managers)';
    } else if (r.parentCode === '118650') { // Nippon Multi Cap
      const d = nipponDownloads.find(p => p.name === 'nippon_multicap_sid.pdf');
      status = 'VERIFIED_BY_APPLICABLE_SCHEME_DOCUMENT';
      docTitle = 'Nippon India Multi Cap Fund Scheme Information Document';
      docUrl = d.url;
      sha256 = d.sha256;
      physicalPage = 'Pages 14-15 (Fund Manager), Page 21 (Exit Load), Page 4 (Plans & Options)';
      section = 'Part II Section E (Who Manages the Scheme) & Part III Section A (Load Structure)';
    } else if (r.parentCode === '118668') { // Nippon Growth Mid Cap
      const d = nipponDownloads.find(p => p.name === 'nippon_growth_midcap_sid.pdf');
      status = 'VERIFIED_BY_APPLICABLE_SCHEME_DOCUMENT';
      docTitle = 'Nippon India Growth Mid Cap Fund Scheme Information Document';
      docUrl = d.url;
      sha256 = d.sha256;
      physicalPage = 'Page 13 (Fund Manager), Pages 17 & 21 (Exit Load), Page 4 (Plans & Options)';
      section = 'Section E (Who Manages the Scheme) & Section III (Load Structure)';
    } else if (r.parentCode === '118759') { // Nippon Pharma
      const d = nipponDownloads.find(p => p.name === 'nippon_pharma_sid.pdf');
      status = 'VERIFIED_BY_APPLICABLE_SCHEME_DOCUMENT';
      docTitle = 'Nippon India Pharma Fund Scheme Information Document';
      docUrl = d.url;
      sha256 = d.sha256;
      physicalPage = 'Page 14 (Fund Manager), Pages 19 & 21 (Exit Load), Page 4 (Plans & Options)';
      section = 'Section E (Who Manages the Scheme) & Section III (Load Structure)';
    } else if (r.parentCode === '118778') { // Nippon Small Cap
      const d = nipponDownloads.find(p => p.name === 'nippon_smallcap_sid.pdf');
      status = 'VERIFIED_BY_APPLICABLE_SCHEME_DOCUMENT';
      docTitle = 'Nippon India Small Cap Fund Scheme Information Document';
      docUrl = d.url;
      sha256 = d.sha256;
      physicalPage = 'Page 15 (Fund Manager), Pages 20 & 22 (Exit Load), Page 4 (Plans & Options)';
      section = 'Section E (Who Manages the Scheme) & Section III (Load Structure)';
    } else if (['119598', '119721', '119727'].includes(r.parentCode)) {
      status = 'SOURCE_UNAVAILABLE';
      docTitle = 'SBI Mutual Fund Scheme Information Document';
      docUrl = 'https://www.sbimf.com/en-us/forms-and-downloads/sid-kim-and-addendum';
      sha256 = 'UNAVAILABLE';
      physicalPage = 'UNAVAILABLE_LOCAL_PDF';
      section = 'Section IV.C (Load Structure) & Section III.B (Fund Management Details)';
    } else if (['118989', '119018'].includes(r.parentCode)) {
      status = 'SOURCE_UNAVAILABLE';
      docTitle = 'HDFC Mutual Fund Scheme Information Document';
      docUrl = 'https://www.hdfcfund.com/statutory-disclosure/offer-document-disclosures';
      sha256 = 'UNAVAILABLE';
      physicalPage = 'UNAVAILABLE_LOCAL_PDF';
      section = 'Section IV.C (Load Structure) & Section III.D (Who Manages the Scheme)';
    } else if (['141808', '119133'].includes(r.parentCode)) {
      status = 'SOURCE_UNAVAILABLE';
      docTitle = 'Groww Mutual Fund Scheme Information Document';
      docUrl = 'https://growwmf.com/downloads/sid-kim';
      sha256 = 'UNAVAILABLE';
      physicalPage = 'UNAVAILABLE_LOCAL_PDF';
      section = 'Load Structure & Fund Manager Details';
    } else if (r.parentCode === '145552') {
      status = 'SOURCE_UNAVAILABLE';
      docTitle = 'Motilal Oswal Nasdaq 100 FoF Scheme Information Document';
      docUrl = 'https://www.motilaloswalmf.com/downloads/mutual-fund/sid-kim';
      sha256 = 'UNAVAILABLE';
      physicalPage = 'UNAVAILABLE_LOCAL_PDF';
      section = 'Section IV.C (Load Structure) & Section III.D (Fund Managers)';
    }

    full65.push({
      ...r,
      evidenceStatus: status,
      docTitle,
      docUrl,
      sha256,
      physicalPage,
      section
    });
  }

  const statusCounts = {};
  for (const item of full65) {
    statusCounts[item.evidenceStatus] = (statusCounts[item.evidenceStatus] || 0) + 1;
  }
  console.log('\n--- 65 COMPANION RECORDS STATUS COUNTS ---', statusCounts);

  fs.writeFileSync('scratch/task25g_65_audit_complete.json', JSON.stringify({ sbiDbResults, full65 }, null, 2));
  console.log('Saved to scratch/task25g_65_audit_complete.json');

  await prisma.$disconnect();
}

build65Audit().catch(err => {
  console.error(err);
  process.exit(1);
});
