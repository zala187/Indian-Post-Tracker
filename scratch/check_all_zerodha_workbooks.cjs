const fs = require('fs');
const path = require('path');
const xlsx = require('../backend/node_modules/xlsx');

const dir = path.resolve('backend/data/verified-disclosures');
const files = fs.readdirSync(dir).filter(f => f.startsWith('49_zerodha_') && f.endsWith('.xlsx'));

for (const f of files) {
  const filePath = path.join(dir, f);
  const wb = xlsx.readFile(filePath);
  const ws = wb.Sheets[wb.SheetNames[0]];
  const data = xlsx.utils.sheet_to_json(ws, { header: 1, defval: '' });
  
  let foundBm = null;
  let foundFootnote = null;
  data.forEach((row, idx) => {
    const s = row.join(' ');
    if (s.toLowerCase().includes('benchmark -') || s.toLowerCase().includes('benchmark:')) {
      foundBm = `Row ${idx + 1}: ${s.trim()}`;
    }
    if (s.trim().startsWith('*Riskometer') || s.trim().startsWith('*')) {
      if (!foundFootnote && s.length < 100) foundFootnote = `Row ${idx + 1}: ${s.trim()}`;
    }
  });
  console.log(`\nFile: ${f}`);
  console.log(' ', foundBm);
  console.log(' ', foundFootnote);
}
