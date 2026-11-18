const xlsx = require('../backend/node_modules/xlsx');
const path = require('path');
const fs = require('fs');
const { PrismaClient } = require('../backend/node_modules/@prisma/client');
const prisma = new PrismaClient();

async function inspectEach() {
  // Quantum
  console.log('=== QUANTUM ===');
  const qFunds = await prisma.mutualFund.findMany({ where: { amc: { code: 'quantum-mf' } } });
  console.log('Quantum DB funds count:', qFunds.length);
  const qwb = xlsx.readFile('backend/data/verified-disclosures/21_quantum_all_schemes_2026_10.xlsx');
  const qIdx = xlsx.utils.sheet_to_json(qwb.Sheets['Index'], { header: 1, defval: '' });
  for (let i = 10; i < qIdx.length; i++) {
    const sName = qIdx[i][0];
    const sCode = qIdx[i][1];
    if (!sName) continue;
    // Find matching in DB
    const m = qFunds.filter(f => f.schemeName.toLowerCase().includes(sName.toLowerCase().replace('quantum ', '')));
    console.log(`Quantum sheet: ${sCode} | Name: ${sName} | DB matches: ${m.length} (${m.map(x => x.schemeCode).join(', ')})`);
  }

  // Samco
  console.log('\n=== SAMCO ===');
  const sFunds = await prisma.mutualFund.findMany({ where: { amc: { code: 'samco-mf' } } });
  console.log('Samco DB funds count:', sFunds.length);
  const samcoFiles = fs.readdirSync('backend/data/verified-disclosures').filter(f => f.startsWith('44_samco_'));
  for (const f of samcoFiles) {
    const wb = xlsx.readFile(`backend/data/verified-disclosures/${f}`);
    const ws = wb.Sheets[wb.SheetNames[0]];
    const rows = xlsx.utils.sheet_to_json(ws, { header: 1, defval: '' });
    // find first 5 rows with text
    let detectedTitle = '';
    for (let r = 0; r < 5; r++) {
      const line = (rows[r] || []).join(' ');
      if (/PORTFOLIO STATEMENT OF (.*?) AS ON/i.test(line)) {
        detectedTitle = line.match(/PORTFOLIO STATEMENT OF (.*?) AS ON/i)[1].trim();
        break;
      }
      if (/OVERNIGHT/i.test(line) && /PORTFOLIO/i.test(line)) {
        detectedTitle = 'Samco Overnight Fund';
        break;
      }
    }
    const cleanTitle = detectedTitle.replace(/\s+/g, ' ').trim();
    const m = sFunds.filter(dbf => {
      const dName = dbf.schemeName.toLowerCase();
      const tName = cleanTitle.toLowerCase();
      return dName.includes(tName) || tName.includes(dName);
    });
    console.log(`File: ${f.padEnd(35)} | Title: ${cleanTitle.padEnd(35)} | DB matches: ${m.length} (${m.map(x => x.schemeCode).join(', ')})`);
  }

  // Zerodha
  console.log('\n=== ZERODHA ===');
  const zFunds = await prisma.mutualFund.findMany({ where: { amc: { code: 'zerodha-case-mf' } } });
  console.log('Zerodha DB funds count:', zFunds.length);
  const zFiles = fs.readdirSync('backend/data/verified-disclosures').filter(f => f.startsWith('49_zerodha_'));
  for (const f of zFiles) {
    const wb = xlsx.readFile(`backend/data/verified-disclosures/${f}`);
    const ws = wb.Sheets[wb.SheetNames[0]];
    const rows = xlsx.utils.sheet_to_json(ws, { header: 1, defval: '' });
    let detectedTitle = '';
    for (let r = 0; r < 5; r++) {
      const line = (rows[r] || []).join(' ');
      if (/STATEMENT OF (.*?) FOR/i.test(line)) {
        detectedTitle = line.match(/STATEMENT OF (.*?) FOR/i)[1].trim();
        break;
      }
      if (/PORTFOLIO/i.test(line) && /ZERODHA/i.test(line)) {
        detectedTitle = line.trim();
        break;
      }
    }
    const cleanTitle = detectedTitle.replace(/\s+/g, ' ').trim();
    // match against DB
    const m = zFunds.filter(dbf => {
      const dName = dbf.schemeName.toLowerCase().replace(/zerodha\s*(case)?/g, '').replace(/[^a-z0-9]/g, '');
      const tName = cleanTitle.toLowerCase().replace(/zerodha\s*(case)?/g, '').replace(/[^a-z0-9]/g, '');
      return dName.includes(tName) || tName.includes(dName);
    });
    console.log(`File: ${f.padEnd(35)} | Title: ${cleanTitle.padEnd(45)} | DB matches: ${m.length} (${m.map(x => x.schemeCode).join(', ')})`);
  }

  // Helios
  console.log('\n=== HELIOS ===');
  const hFunds = await prisma.mutualFund.findMany({ where: { amc: { code: 'helios-mf' } } });
  console.log('Helios DB funds count:', hFunds.length);
  const hFiles = fs.readdirSync('backend/data/verified-disclosures').filter(f => f.startsWith('47_helios_'));
  for (const f of hFiles) {
    const wb = xlsx.readFile(`backend/data/verified-disclosures/${f}`);
    const ws = wb.Sheets[wb.SheetNames[0]];
    const rows = xlsx.utils.sheet_to_json(ws, { header: 1, defval: '' });
    let detectedTitle = '';
    for (let r = 0; r < 6; r++) {
      const line = (rows[r] || []).join(' ');
      if (/SCHEME NAME\s*:\s*([^(\r\n]+)/i.test(line)) {
        detectedTitle = line.match(/SCHEME NAME\s*:\s*([^(\r\n]+)/i)[1].trim();
        break;
      }
    }
    const cleanTitle = detectedTitle.replace(/\s+/g, ' ').trim();
    const m = hFunds.filter(dbf => {
      const dName = dbf.schemeName.toLowerCase().replace(/[^a-z0-9]/g, '');
      const tName = cleanTitle.toLowerCase().replace(/[^a-z0-9]/g, '');
      return dName.includes(tName) || tName.includes(dName);
    });
    console.log(`File: ${f.padEnd(35)} | Title: ${cleanTitle.padEnd(35)} | DB matches: ${m.length} (${m.map(x => x.schemeCode).join(', ')})`);
  }
}

inspectEach().catch(console.error).finally(() => prisma.$disconnect());
