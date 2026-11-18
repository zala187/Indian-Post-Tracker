const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const dspPdfPath = path.resolve('backend/data/evidence-task6/dsp_liquid_sid.pdf');
const buf = fs.readFileSync(dspPdfPath);
const str = buf.toString('latin1');

// In PDF, pages are marked by /Type /Page
// Let's find each page and its contents / stream references
const pageRegex = /<<[^>]*?\/Type\s*\/Page\b([\s\S]*?)>>/g;
let pMatch;
let pageCount = 0;
const pages = [];

while ((pMatch = pageRegex.exec(str)) !== null) {
  pageCount++;
  const pageDict = pMatch[1];
  const contentsMatch = pageDict.match(/\/Contents\s+(\d+)\s+0\s+R/);
  const contentsArrayMatch = pageDict.match(/\/Contents\s*\[(.*?)\]/);
  pages.push({
    pageNum: pageCount,
    dict: pageDict,
    singleRef: contentsMatch ? parseInt(contentsMatch[1]) : null,
    arrayRefs: contentsArrayMatch ? contentsArrayMatch[1].trim().split(/\s+/).filter(x => !isNaN(x)).map(x => parseInt(x)) : null
  });
}

console.log('Total pages found:', pageCount);

// Also look for page headers / footers in streams
function decodeStream(rawText) {
  let decoded = '';
  const tjRegex = /(?:\[(.*?)\]\s*TJ|\((.*?)\)\s*Tj|<([0-9A-Fa-f]+)>\s*Tj)/gs;
  let match;
  while ((match = tjRegex.exec(rawText)) !== null) {
    if (match[1]) {
      const hexOrLitRegex = /\((.*?)\)/g;
      let p;
      while ((p = hexOrLitRegex.exec(match[1])) !== null) {
        if (p[1]) decoded += p[1];
      }
    } else if (match[2]) {
      decoded += match[2];
    }
  }
  return decoded;
}

const streamRegex = /stream\r?\n([\s\S]*?)\r?\nendstream/g;
let m;
let sIdx = 0;
while ((m = streamRegex.exec(str)) !== null) {
  sIdx++;
  let decomp = null;
  try {
    decomp = zlib.inflateSync(Buffer.from(m[1], 'latin1')).toString('latin1');
  } catch(e) {
    decomp = m[1];
  }
  const decoded = decodeStream(decomp);
  
  if (decoded.includes('Shalini Vasanta') && decoded.includes('Karan Mundhra')) {
    console.log(`Stream #${sIdx} contains Fund Managers. Text sample:`);
    console.log(decoded.substring(0, 200));
  }
  if (decoded.includes('0.0070%') && decoded.includes('Day 1')) {
    console.log(`Stream #${sIdx} contains Exit Load schedule. Text sample:`);
    console.log(decoded.substring(0, 200));
  }
}
