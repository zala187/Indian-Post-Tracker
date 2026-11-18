const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const dspPdfPath = path.resolve('backend/data/evidence-task6/dsp_liquid_sid.pdf');
const buf = fs.readFileSync(dspPdfPath);
const str = buf.toString('latin1');

// Extract all ToUnicode CMaps if any
const allCmaps = {};
const tuRegex = /\b(\d+)\s+0\s+obj\b[\s\S]*?begincmap([\s\S]*?)endcmap/g;
let cmMatch;
while ((cmMatch = tuRegex.exec(str)) !== null) {
  const cmapText = cmMatch[2];
  const bfcharRegex = /<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]+)>/g;
  let m;
  while ((m = bfcharRegex.exec(cmapText)) !== null) {
    allCmaps[m[1].toLowerCase()] = String.fromCharCode(parseInt(m[2], 16));
  }
}
console.log('Total CMap entries:', Object.keys(allCmaps).length);

function decodeStream(rawText) {
  let decoded = '';
  const tjRegex = /(?:\[(.*?)\]\s*TJ|\((.*?)\)\s*Tj|<([0-9A-Fa-f]+)>\s*Tj)/gs;
  let match;
  while ((match = tjRegex.exec(rawText)) !== null) {
    if (match[1]) {
      const parts = match[1];
      const hexOrLitRegex = /<([0-9A-Fa-f]+)>|\((.*?)\)/g;
      let p;
      while ((p = hexOrLitRegex.exec(parts)) !== null) {
        if (p[1]) {
          const hex = p[1];
          for (let i = 0; i < hex.length; i += 4) {
            const code = hex.substring(i, i + 4).toLowerCase();
            decoded += allCmaps[code] || '';
          }
        } else if (p[2]) {
          decoded += p[2];
        }
      }
    } else if (match[2]) {
      decoded += match[2];
    } else if (match[3]) {
      const hex = match[3];
      for (let i = 0; i < hex.length; i += 4) {
        const code = hex.substring(i, i + 4).toLowerCase();
        decoded += allCmaps[code] || '';
      }
    }
  }
  return decoded;
}

const streamRegex = /stream\r?\n([\s\S]*?)\r?\nendstream/g;
let m;
let sIdx = 0;
const mgrStreams = [];
const loadStreams = [];

while ((m = streamRegex.exec(str)) !== null) {
  sIdx++;
  let decomp = null;
  try {
    decomp = zlib.inflateSync(Buffer.from(m[1], 'latin1')).toString('latin1');
  } catch(e) {
    decomp = m[1];
  }
  
  // Try decoded with CMap, or direct regex on decomp
  const decoded = decodeStream(decomp);
  const textToCheck = decoded.length > 50 ? decoded : decomp;

  if (textToCheck.toLowerCase().includes('mundhra') || textToCheck.toLowerCase().includes('shalini') || textToCheck.toLowerCase().includes('khudania')) {
    mgrStreams.push({ sIdx, decodedLen: decoded.length, rawLen: decomp.length, text: textToCheck });
  }

  if (textToCheck.toLowerCase().includes('exit load') || textToCheck.toLowerCase().includes('day 1') || textToCheck.toLowerCase().includes('0.0070')) {
    loadStreams.push({ sIdx, decodedLen: decoded.length, rawLen: decomp.length, text: textToCheck });
  }
}

console.log('Manager streams found:', mgrStreams.length);
for (const s of mgrStreams) {
  console.log(`\n=== Stream #${s.sIdx} (decodedLen=${s.decodedLen}) ===`);
  const idx = s.text.toLowerCase().indexOf('mundhra');
  console.log(s.text.substring(Math.max(0, idx - 100), Math.min(s.text.length, idx + 400)));
}

console.log('\nLoad streams found:', loadStreams.length);
for (const s of loadStreams) {
  console.log(`\n=== Stream #${s.sIdx} (decodedLen=${s.decodedLen}) ===`);
  const idx = s.text.toLowerCase().indexOf('0.0070') !== -1 ? s.text.toLowerCase().indexOf('0.0070') : s.text.toLowerCase().indexOf('exit load');
  console.log(s.text.substring(Math.max(0, idx - 100), Math.min(s.text.length, idx + 400)));
}
