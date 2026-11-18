const path = require('path');
const xlsx = require('../backend/node_modules/xlsx');

const filePath = path.resolve(__dirname, '../backend/data/verified-disclosures/93_monarch_overnight_2024_09.xls');
const wb = xlsx.readFile(filePath);
const sheet = wb.Sheets['MNOVNFD'];

const keys = Object.keys(sheet).filter(k => !k.startsWith('!'));
for (const k of keys) {
  const row = parseInt(k.replace(/^[A-Z]+/, ''), 10);
  if (row >= 26) {
    console.log(`${k}: ${JSON.stringify(sheet[k].v)}`);
  }
}
