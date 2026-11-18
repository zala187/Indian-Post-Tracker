const fs = require('fs');
const path = require('path');

const dspPdfPath = path.resolve('backend/data/evidence-task6/dsp_liquid_sid.pdf');
const buf = fs.readFileSync(dspPdfPath);
const str = buf.toString('latin1');

// Find all stream objects and their object IDs
const streamObjRegex = /(\d+)\s+0\s+obj[\s\S]*?stream\r?\n/g;
let m;
let sIndex = 0;
const streamMap = {}; // streamIndex -> objId

while ((m = streamObjRegex.exec(str)) !== null) {
  sIndex++;
  streamMap[sIndex] = parseInt(m[1]);
}

console.log(`Stream #38 objId: ${streamMap[38]}`);
console.log(`Stream #47 objId: ${streamMap[47]}`);

// Now find which page references these objIds in /Contents
const pageObjRegex = /(\d+)\s+0\s+obj[\s\S]*?\/Type\s*\/Page\b([\s\S]*?)endobj/g;
let pMatch;
let pageNumber = 0;

while ((pMatch = pageObjRegex.exec(str)) !== null) {
  pageNumber++;
  const pageDict = pMatch[2];
  if (pageDict.includes(`${streamMap[38]} 0 R`)) {
    console.log(`Stream #38 (Fund Managers) is on Page #${pageNumber}!`);
  }
  if (pageDict.includes(`${streamMap[47]} 0 R`)) {
    console.log(`Stream #47 (Exit Load) is on Page #${pageNumber}!`);
  }
}
