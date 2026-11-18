const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

async function downloadFundPerformance() {
  const url = 'https://www.dspim.com/media/pages/mandatory-disclosures/portfolio-disclosures/f9d0c9bec9-1793879180/fund-performance_oct2026.xlsx';
  const outDir = path.resolve('backend/data/evidence-closure-task25g');
  const outFile = path.join(outDir, 'dsp_fund_performance_oct2026.xlsx');
  
  console.log('Downloading from:', url);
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

  // Inspect sheets with xlsx
  const xlsx = require('../backend/node_modules/xlsx');
  const wb = xlsx.readFile(outFile);
  console.log('Sheet Names:', wb.SheetNames);
}

downloadFundPerformance().catch(console.error);
