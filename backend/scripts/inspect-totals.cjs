const fs = require('fs');
const path = require('path');
const xlsx = require('xlsx');

const dir = path.join(__dirname, '../data/verified-disclosures');

const sbiWb = xlsx.readFile(path.join(dir, '6_sbi_all_schemes_2024_09.xlsx'));
const slmfRows = xlsx.utils.sheet_to_json(sbiWb.Sheets['SLMF'], { header: 1 });
for (let i = 0; i < slmfRows.length; i++) {
  const line = (slmfRows[i] || []).join(' | ');
  if (/grand\s*total|net\s*assets|total\s+net\s+assets|portfolio\s+total/i.test(line)) {
    console.log('SBI SLMF Row ' + i + ': ' + line);
  }
}

const tataWb = xlsx.readFile(path.join(dir, '71_tata_all_schemes_2024_09.xlsx'));
const tbfsfRows = xlsx.utils.sheet_to_json(tataWb.Sheets['TBFSF'], { header: 1 });
for (let i = 0; i < tbfsfRows.length; i++) {
  const line = (tbfsfRows[i] || []).join(' | ');
  if (/grand\s*total|net\s*assets|total\s+net\s+assets|portfolio\s+total/i.test(line)) {
    console.log('Tata TBFSF Row ' + i + ': ' + line);
  }
}
