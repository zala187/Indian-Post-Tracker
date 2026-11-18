const fs = require('fs');
const path = require('path');

const filePath = path.resolve(__dirname, '../backend/data/verified-disclosures/NAVAll.txt');
const raw = fs.readFileSync(filePath, 'utf-8');
const codes = ['142916', '143451', '142913', '143452', '139251', '139252', '131348', '131537', '131346', '131539'];

const lines = raw.split(/\r?\n/);
lines.forEach(line => {
  const parts = line.split(';');
  if (codes.includes(parts[0])) {
    console.log(`CODE: ${parts[0]} | ISIN1: ${parts[1]} | ISIN2: ${parts[2]} | NAME: ${parts[3]} | FIELD4: ${parts[4] || ''} | FIELD5: ${parts[5] || ''} | FIELD6: ${parts[6] || ''} | FIELD7: ${parts[7] || ''}`);
  }
});
