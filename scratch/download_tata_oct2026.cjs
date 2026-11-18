const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

async function downloadTataOct2026() {
  const url = 'https://www.tatamutualfund.com/system/files/2026-11/Monthly%20Portfolio%20as%20on%2031st%20October%202026....xlsx';
  const outDir = path.resolve('backend/data/evidence-closure-task25g');
  const outFile = path.join(outDir, 'tata_all_schemes_2026_10.xlsx');
  
  console.log('Downloading Tata October 2026 workbook from:', url);
  const res = await fetch(url, {
    headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' }
  });
  if (!res.ok) {
    console.error('Failed to download:', res.status, res.statusText);
    return;
  }
  const buffer = Buffer.from(await res.arrayBuffer());
  fs.writeFileSync(outFile, buffer);
  
  const hash = crypto.createHash('sha256').update(buffer).digest('hex');
  console.log('Downloaded successfully!');
  console.log('Saved to:', outFile);
  console.log('File size:', buffer.length, 'bytes');
  console.log('SHA-256:', hash);

  const xlsx = require('../backend/node_modules/xlsx');
  const wb = xlsx.readFile(outFile);
  console.log('Total Sheets:', wb.SheetNames.length);
  console.log('Sheet Names:', wb.SheetNames);
}

downloadTataOct2026().catch(console.error);
