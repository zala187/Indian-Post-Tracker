const xlsx = require('../backend/node_modules/xlsx');
const path = require('path');
const { PrismaClient } = require('../backend/node_modules/@prisma/client');
const prisma = new PrismaClient();

function normalize(s) {
  return (s || '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

async function matchSchemes() {
  const amcs = ['dsp-mf', 'quantum-mf', 'samco-mf', 'zerodha-case-mf', 'helios-mf'];
  
  for (const code of amcs) {
    const amc = await prisma.amc.findUnique({
      where: { code },
      include: {
        mutualFunds: true
      }
    });

    console.log(`\n========================================`);
    console.log(`Matching for AMC: ${amc.name} (${code}) - Total DB schemes: ${amc.mutualFunds.length}`);

    if (code === 'dsp-mf') {
      const wb = xlsx.readFile('backend/data/verified-disclosures/12_dsp_statutory_debt_2026_10.xlsx');
      for (const sName of wb.SheetNames) {
        const ws = wb.Sheets[sName];
        const rows = xlsx.utils.sheet_to_json(ws, { header: 1, defval: '' });
        const title = (rows[0] && rows[0].find(c => String(c).trim().length > 3)) || sName;
        const normTitle = normalize(title.replace(/\(.*\)/, ''));
        const matches = amc.mutualFunds.filter(f => {
          const normDb = normalize(f.schemeName);
          return normDb.includes(normTitle) || normTitle.includes(normDb);
        });
        console.log(`Sheet: ${sName.padEnd(20)} | Title: ${String(title).slice(0, 35).padEnd(35)} | DB matches: ${matches.length}`);
      }
    } else if (code === 'quantum-mf') {
      const wb = xlsx.readFile('backend/data/verified-disclosures/21_quantum_all_schemes_2026_10.xlsx');
      const wsIdx = wb.Sheets['Index'];
      const idxRows = xlsx.utils.sheet_to_json(wsIdx, { header: 1, defval: '' });
      for (let i = 10; i < idxRows.length; i++) {
        const schemeTitle = idxRows[i][0];
        const sheetCode = idxRows[i][1];
        if (!schemeTitle) continue;
        const normTitle = normalize(schemeTitle);
        const matches = amc.mutualFunds.filter(f => {
          const normDb = normalize(f.schemeName);
          return normDb.includes(normTitle) || normTitle.includes(normDb);
        });
        console.log(`Sheet: ${sheetCode.padEnd(10)} | Title: ${schemeTitle.padEnd(35)} | DB matches: ${matches.length}`);
      }
    } else if (code === 'samco-mf') {
      const fs = require('fs');
      const files = fs.readdirSync('backend/data/verified-disclosures').filter(f => f.startsWith('44_samco_'));
      for (const f of files) {
        const wb = xlsx.readFile(`backend/data/verified-disclosures/${f}`);
        const ws = wb.Sheets[wb.SheetNames[0]];
        const rows = xlsx.utils.sheet_to_json(ws, { header: 1, defval: '' });
        const titleRow = rows[2] && rows[2][0] ? String(rows[2][0]) : '';
        const matchTitle = titleRow.match(/STATEMENT OF (.*?) AS ON/i);
        const schemeTitle = matchTitle ? matchTitle[1].trim() : f;
        const normTitle = normalize(schemeTitle);
        const matches = amc.mutualFunds.filter(f => {
          const normDb = normalize(f.schemeName);
          return normDb.includes(normTitle) || normTitle.includes(normDb);
        });
        console.log(`File: ${f.padEnd(32)} | Title: ${schemeTitle.padEnd(35)} | DB matches: ${matches.length}`);
      }
    } else if (code === 'zerodha-case-mf') {
      const fs = require('fs');
      const files = fs.readdirSync('backend/data/verified-disclosures').filter(f => f.startsWith('49_zerodha_'));
      for (const f of files) {
        const wb = xlsx.readFile(`backend/data/verified-disclosures/${f}`);
        const ws = wb.Sheets[wb.SheetNames[0]];
        const rows = xlsx.utils.sheet_to_json(ws, { header: 1, defval: '' });
        const titleRow = rows[1] && rows[1][0] ? String(rows[1][0]) : '';
        const matchTitle = titleRow.match(/STATEMENT OF (.*?) FOR/i);
        const schemeTitle = matchTitle ? matchTitle[1].trim() : f;
        const normTitle = normalize(schemeTitle.replace('ZERODHA CASE', ''));
        const matches = amc.mutualFunds.filter(f => {
          const normDb = normalize(f.schemeName.replace('Zerodha CASE', ''));
          return normDb.includes(normTitle) || normTitle.includes(normDb);
        });
        console.log(`File: ${f.padEnd(32)} | Title: ${schemeTitle.slice(0, 35).padEnd(35)} | DB matches: ${matches.length}`);
      }
    } else if (code === 'helios-mf') {
      const fs = require('fs');
      const files = fs.readdirSync('backend/data/verified-disclosures').filter(f => f.startsWith('47_helios_'));
      for (const f of files) {
        const wb = xlsx.readFile(`backend/data/verified-disclosures/${f}`);
        const ws = wb.Sheets[wb.SheetNames[0]];
        const rows = xlsx.utils.sheet_to_json(ws, { header: 1, defval: '' });
        const titleRow = rows[2] && rows[2][1] ? String(rows[2][1]) : '';
        const schemeTitle = titleRow.split('(')[0].trim();
        const normTitle = normalize(schemeTitle);
        const matches = amc.mutualFunds.filter(f => {
          const normDb = normalize(f.schemeName);
          return normDb.includes(normTitle) || normTitle.includes(normDb);
        });
        console.log(`File: ${f.padEnd(32)} | Title: ${schemeTitle.padEnd(35)} | DB matches: ${matches.length}`);
      }
    }
  }
}

matchSchemes().catch(console.error).finally(() => prisma.$disconnect());
