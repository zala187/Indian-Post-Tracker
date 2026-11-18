const fs = require('fs');
const path = require('path');

const dspPdfPath = path.resolve('backend/data/evidence-task6/dsp_liquid_sid.pdf');
const buf = fs.readFileSync(dspPdfPath);
const str = buf.toString('latin1');

const pageObjRegex = /(\d+)\s+0\s+obj([\s\S]*?)endobj/g;
let pMatch;
let pageCount = 0;
while ((pMatch = pageObjRegex.exec(str)) !== null) {
  if (pMatch[2].includes('/Type /Page') || pMatch[2].includes('/Type/Page')) {
    pageCount++;
    if (pMatch[2].includes(' 31 0 R') || pMatch[2].includes('[31 0 R]') || pMatch[2].includes('[ 31 0 R') || pMatch[2].includes('/Contents 31 0 R')) {
      console.log(`Stream #38 (obj 31) is on Page #${pageCount} (obj ${pMatch[1]})!`);
    }
    if (pMatch[2].includes(' 51 0 R') || pMatch[2].includes('[51 0 R]') || pMatch[2].includes('[ 51 0 R') || pMatch[2].includes('/Contents 51 0 R')) {
      console.log(`Stream #47 (obj 51) is on Page #${pageCount} (obj ${pMatch[1]})!`);
    }
  }
}
console.log(`Total Pages scanned: ${pageCount}`);
