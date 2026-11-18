const fs = require('fs');
const path = require('path');

const dspPdfPath = path.resolve('backend/data/evidence-task6/dsp_liquid_sid.pdf');
const buf = fs.readFileSync(dspPdfPath);
const str = buf.toString('latin1');

// Count /Type /Page
const countPages = (str.match(/\/Type\s*\/Page\b/g) || []).length;
console.log('Total /Type /Page count:', countPages);

// Find all Page objects
const pageObjRegex = /(\d+)\s+0\s+obj[\s\S]*?\/Type\s*\/Page\b[\s\S]*?endobj/g;
let match;
let pIdx = 0;
while ((match = pageObjRegex.exec(str)) !== null) {
  pIdx++;
  const objText = match[0];
  if (objText.includes('/Contents')) {
    // console.log(`Page #${pIdx}: obj text length ${objText.length}`);
  }
}
console.log('Total page objects:', pIdx);
