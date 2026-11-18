const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const dspPdfPath = path.resolve('backend/data/evidence-task6/dsp_liquid_sid.pdf');
const buf = fs.readFileSync(dspPdfPath);
const str = buf.toString('latin1');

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
  
  if (sIdx >= 35 && sIdx <= 42) {
    const pageMatches = decoded.match(/(\d+)\s*$/m) || decoded.match(/Page\s*(\d+)/i) || decoded.match(/\|\s*(\d+)\s*\|/);
    console.log(`Stream #${sIdx} length=${decoded.length}, endText: ${decoded.slice(-80).replace(/\n/g, ' ')}`);
  }
  if (sIdx >= 45 && sIdx <= 50) {
    console.log(`Stream #${sIdx} length=${decoded.length}, endText: ${decoded.slice(-80).replace(/\n/g, ' ')}`);
  }
}
