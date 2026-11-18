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
  if (sIdx === 37 || sIdx === 38 || sIdx === 47 || sIdx === 48) {
    const dec = decodeStream(decomp);
    console.log(`Stream #${sIdx} lines containing numbers or page:`);
    const lines = dec.split(/\r?\n/).filter(l => l.trim().length > 0);
    for (const l of lines.slice(0, 5)) console.log('  START:', l.trim().substring(0, 100));
    for (const l of lines.slice(-5)) console.log('  END:', l.trim().substring(0, 100));
  }
}
