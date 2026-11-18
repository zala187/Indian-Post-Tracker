const fs = require('fs');
const zlib = require('zlib');
const path = require('path');

const pdfPath = path.resolve('backend/data/evidence-task6/tata_money_market_sid.pdf');
const buf = fs.readFileSync(pdfPath);
const str = buf.toString('latin1');

// Extract all ToUnicode CMaps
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
while ((m = streamRegex.exec(str)) !== null) {
  sIdx++;
  try {
    const decomp = zlib.inflateSync(Buffer.from(m[1], 'latin1')).toString('latin1');
    const text = decodeStream(decomp);
    if (text.toLowerCase().includes('exit load') || text.toLowerCase().includes('load structure')) {
      console.log(`\n=== Stream #${sIdx} has Exit Load / Load Structure ===`);
      console.log(`Length: ${text.length}`);
      const exitIdx = text.toLowerCase().indexOf('exit load');
      const start = Math.max(0, exitIdx - 100);
      const end = Math.min(text.length, exitIdx + 300);
      console.log('Snippet around "exit load":\n', text.substring(start, end));
    }
  } catch(e) {}
}
