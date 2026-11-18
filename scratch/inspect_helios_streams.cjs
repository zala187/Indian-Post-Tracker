const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const heliosPdf = path.resolve('backend/data/evidence-task6/helios_flexicap_sid.pdf');
const buf = fs.readFileSync(heliosPdf);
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
  const textToCheck = decoded.length > 50 ? decoded : decomp;

  if (textToCheck.includes('Alok Bahl') || textToCheck.includes('Pratik Singh')) {
    console.log(`\n=== Helios Manager Stream #${sIdx} ===`);
    const idx = textToCheck.indexOf('Alok Bahl');
    console.log(textToCheck.substring(Math.max(0, idx - 100), Math.min(textToCheck.length, idx + 400)));
  }

  if (textToCheck.includes('3 months') && (textToCheck.includes('Exit Load') || textToCheck.includes('exit load') || textToCheck.includes('LOAD STRUCTURE') || textToCheck.includes('10%'))) {
    console.log(`\n=== Helios Load Stream #${sIdx} ===`);
    const idx = textToCheck.indexOf('3 months');
    console.log(textToCheck.substring(Math.max(0, idx - 100), Math.min(textToCheck.length, idx + 400)));
  }
}
