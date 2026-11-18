const fs = require('fs');
const path = require('path');

const dspPdfPath = path.resolve('backend/data/evidence-task6/dsp_liquid_sid.pdf');
const buf = fs.readFileSync(dspPdfPath);
const str = buf.toString('latin1');

const pageObjRegex = /(\d+)\s+0\s+obj[\s\S]*?\/Type\s*\/Page\b([\s\S]*?)endobj/g;
let pMatch;
let pageNumber = 0;
while ((pMatch = pageObjRegex.exec(str)) !== null) {
  pageNumber++;
  if (pageNumber <= 5) {
    console.log(`Page #${pageNumber} objId: ${pMatch[1]}`);
    console.log(`Dict snippet: ${pMatch[2].substring(0, 200).replace(/\r?\n/g, ' ')}`);
  }
}
