const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const barodaPdf = path.resolve('backend/data/evidence-task6/baroda_large_midcap_sid.pdf');
const buf = fs.readFileSync(barodaPdf);
const str = buf.toString('latin1');

// Extract CMap from obj 4521 (which is font F5)
const tuObjRegex = new RegExp(`\\b4521\\s+0\\s+obj[\\s\\S]*?stream\\r?\\n([\\s\\S]*?)\\r?\\nendstream`);
const tuObjMatch = str.match(tuObjRegex);
const cmapDecomp = zlib.inflateSync(Buffer.from(tuObjMatch[1], 'latin1')).toString('latin1');
const f5Cmap = {};

// Parse bfranges
const rangeBlocks = cmapDecomp.match(/beginbfrange([\s\S]*?)endbfrange/g) || [];
for (const block of rangeBlocks) {
  const lines = block.split(/\r?\n/);
  for (const line of lines) {
    const arrMatch = line.match(/<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]+)>\s*\[(.*?)\]/);
    if (arrMatch) {
      const start = parseInt(arrMatch[1], 16);
      const targets = (arrMatch[3].match(/<([0-9A-Fa-f]+)>/g) || []).map(t => parseInt(t.slice(1, -1), 16));
      targets.forEach((tgt, idx) => {
        const hexCode = (start + idx).toString(16).padStart(4, '0').toLowerCase();
        f5Cmap[hexCode] = String.fromCharCode(tgt);
      });
      continue;
    }
    const scalarMatch = line.match(/<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]+)>/);
    if (scalarMatch) {
      const start = parseInt(scalarMatch[1], 16);
      const end = parseInt(scalarMatch[2], 16);
      const target = parseInt(scalarMatch[3], 16);
      for (let code = start; code <= end; code++) {
        const hexCode = code.toString(16).padStart(4, '0').toLowerCase();
        f5Cmap[hexCode] = String.fromCharCode(target + (code - start));
      }
    }
  }
}
const charBlocks = cmapDecomp.match(/beginbfchar([\s\S]*?)endbfchar/g) || [];
for (const block of charBlocks) {
  const bfcharRegex = /<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]+)>/g;
  let cm;
  while ((cm = bfcharRegex.exec(block)) !== null) {
    f5Cmap[cm[1].toLowerCase()] = String.fromCharCode(parseInt(cm[2], 16));
  }
}

// Decode Stream #1 strictly within BT ... ET blocks
const m1 = /stream\r?\n([\s\S]*?)\r?\nendstream/g.exec(str);
const decomp1 = zlib.inflateSync(Buffer.from(m1[1], 'latin1')).toString('latin1');

const btEtRegex = /BT([\s\S]*?)ET/g;
let btMatch;
const decodedTokens = [];

while ((btMatch = btEtRegex.exec(decomp1)) !== null) {
  const block = btMatch[1];
  const tjRegex = /(?:\[(.*?)\]\s*TJ|\((.*?)\)\s*Tj|<([0-9A-Fa-f]+)>\s*Tj)/gs;
  let m;
  while ((m = tjRegex.exec(block)) !== null) {
    if (m[1]) {
      const parts = m[1];
      const hexOrLitRegex = /<([0-9A-Fa-f]+)>|\((.*?)\)/g;
      let p;
      while ((p = hexOrLitRegex.exec(parts)) !== null) {
        if (p[1]) {
          const hex = p[1];
          for (let i = 0; i < hex.length; i += 4) {
            const code = hex.substring(i, i + 4).toLowerCase();
            decodedTokens.push(f5Cmap[code] || '');
          }
        } else if (p[2]) {
          decodedTokens.push(p[2]);
        }
      }
    } else if (m[2]) {
      decodedTokens.push(m[2]);
    } else if (m[3]) {
      const hex = m[3];
      for (let i = 0; i < hex.length; i += 4) {
        const code = hex.substring(i, i + 4).toLowerCase();
        decodedTokens.push(f5Cmap[code] || '');
      }
    }
  }
}

const joined = decodedTokens.join('').replace(/\s+/g, ' ');
const exitIdx = joined.indexOf('Exit Load:');
console.log('--- CLEAN JOINED TEXT AROUND EXIT LOAD ---');
console.log(joined.substring(exitIdx, exitIdx + 400));
