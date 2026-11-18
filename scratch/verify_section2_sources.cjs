const xlsx = require('../backend/node_modules/xlsx');
const path = require('path');
const fs = require('fs');

const dir = path.resolve('backend/data/verified-disclosures');

console.log('======================================================================');
console.log('              SECTION 2: SOURCE DISCLOSURES VERIFICATION               ');
console.log('======================================================================\n');

// 1. DSP
console.log('--- 1. DSP Asset Managers (dsp-mf) ---');
console.log('Official Portal:     https://www.dspim.com');
console.log('Disclosures URL:     https://www.dspim.com/mandatory-disclosures/portfolio-disclosures');
const dspFile = '12_dsp_statutory_debt_2026_10.xlsx';
const dspPath = path.join(dir, dspFile);
const dspStat = fs.statSync(dspPath);
console.log(`Downloaded File:     ${dspFile} (${(dspStat.size / 1024).toFixed(1)} KB)`);
const dspWb = xlsx.readFile(dspPath);
console.log(`Total Sheets:        ${dspWb.SheetNames.length}`);
console.log(`Sheet Names:         ${dspWb.SheetNames.slice(0, 10).join(', ')} ...`);
// check reporting date from LIQUID sheet
const dspWs = dspWb.Sheets['LIQUID'];
const dspRows = xlsx.utils.sheet_to_json(dspWs, { header: 1, defval: '' });
console.log(`Sheet 'LIQUID' Row 0: ${dspRows[0][0]}`);
console.log(`Sheet 'LIQUID' Row 1: ${dspRows[1][0]}`);
console.log(`Sample Source Row:   ${JSON.stringify(dspRows[8].filter(c => c !== ''))}`);

// 2. Quantum
console.log('\n--- 2. Quantum Asset Management (quantum-mf) ---');
console.log('Official Portal:     https://www.quantumamc.com');
console.log('Disclosures URL:     https://www.quantumamc.com/portfolio/combined/-1/1/0/0');
const qFile = '21_quantum_all_schemes_2026_10.xlsx';
const qPath = path.join(dir, qFile);
const qStat = fs.statSync(qPath);
console.log(`Downloaded File:     ${qFile} (${(qStat.size / 1024).toFixed(1)} KB)`);
const qWb = xlsx.readFile(qPath);
console.log(`Total Sheets:        ${qWb.SheetNames.length}`);
console.log(`Sheet Names:         ${qWb.SheetNames.join(', ')}`);
const qWs = qWb.Sheets['QLTEVF'];
const qRows = xlsx.utils.sheet_to_json(qWs, { header: 1, defval: '' });
console.log(`Sheet 'QLTEVF' Row 6: ${qRows[6][0]}`);
console.log(`Sheet 'QLTEVF' Row 8: ${qRows[8][0]}`);
console.log(`Sample Source Row:   ${JSON.stringify(qRows[16].filter(c => c !== ''))}`);

// 3. Samco
console.log('\n--- 3. Samco Asset Management (samco-mf) ---');
console.log('Official Portal:     https://www.samcomf.com');
console.log('Disclosures URL:     https://www.samcomf.com/StatutoryDisclosure');
const samcoFiles = fs.readdirSync(dir).filter(f => f.startsWith('44_samco_'));
console.log(`Downloaded Files:    ${samcoFiles.length} workbooks`);
samcoFiles.forEach(f => {
  const sPath = path.join(dir, f);
  const sWb = xlsx.readFile(sPath);
  const sWs = sWb.Sheets[sWb.SheetNames[0]];
  const sRows = xlsx.utils.sheet_to_json(sWs, { header: 1, defval: '' });
  let rDate = '';
  for (let r = 0; r < 5; r++) {
    const txt = (sRows[r] || []).join(' ');
    if (/OCTOBER 31, 2026|31102026/i.test(txt)) { rDate = txt.trim(); break; }
  }
  console.log(`  ${f.padEnd(35)} | Sheet: ${sWb.SheetNames[0].padEnd(10)} | Header: ${rDate.slice(0, 50)}`);
});

// 4. Zerodha
console.log('\n--- 4. Zerodha CASE Mutual Fund (zerodha-case-mf) ---');
console.log('Official Portal:     https://www.zerodhacasefunds.com');
console.log('Disclosures URL:     https://www.zerodhacasefunds.com/resources/disclosures');
const zerodhaFiles = fs.readdirSync(dir).filter(f => f.startsWith('49_zerodha_'));
console.log(`Downloaded Files:    ${zerodhaFiles.length} workbooks`);
zerodhaFiles.forEach(f => {
  const zPath = path.join(dir, f);
  const zWb = xlsx.readFile(zPath);
  const zWs = zWb.Sheets[zWb.SheetNames[0]];
  const zRows = xlsx.utils.sheet_to_json(zWs, { header: 1, defval: '' });
  let rDate = '';
  for (let r = 0; r < 5; r++) {
    const txt = (zRows[r] || []).join(' ');
    if (/OCTOBER 2026/i.test(txt)) { rDate = txt.trim(); break; }
  }
  console.log(`  ${f.padEnd(35)} | Sheet: ${zWb.SheetNames[0].padEnd(10)} | Header: ${rDate.slice(0, 50)}`);
});

// 5. Helios
console.log('\n--- 5. Helios Mutual Fund (helios-mf) ---');
console.log('Official Portal:     https://www.heliosmf.in');
console.log('Disclosures URL:     https://www.heliosmf.in/portfolio-disclosure');
const heliosFiles = fs.readdirSync(dir).filter(f => f.startsWith('47_helios_'));
console.log(`Downloaded Files:    ${heliosFiles.length} workbooks`);
heliosFiles.forEach(f => {
  const hPath = path.join(dir, f);
  const hWb = xlsx.readFile(hPath);
  const hWs = hWb.Sheets[hWb.SheetNames[0]];
  const hRows = xlsx.utils.sheet_to_json(hWs, { header: 1, defval: '' });
  let sName = '';
  let sDate = '';
  for (let r = 0; r < 6; r++) {
    const txt = (hRows[r] || []).join(' ');
    if (/SCHEME NAME/i.test(txt)) sName = txt.replace(/[\r\n]+/g, ' ').trim();
    if (/PORTFOLIO STATEMENT AS ON/i.test(txt)) sDate = txt.trim();
  }
  console.log(`  ${f.padEnd(35)} | Sheet: ${hWb.SheetNames[0].padEnd(10)} | Name: ${sName.slice(0, 35)} | Date: ${sDate}`);
});
