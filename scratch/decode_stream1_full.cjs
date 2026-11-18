const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const barodaPdf = path.resolve('backend/data/evidence-task6/baroda_large_midcap_sid.pdf');
const buf = fs.readFileSync(barodaPdf);
const str = buf.toString('latin1');

// Extract ALL CMaps in Baroda PDF (supporting both scalar and array bfranges)
const globalCmap = {};
const streamRegex = /stream\r?\n([\s\S]*?)\r?\nendstream/g;
let m;
while ((m = streamRegex.exec(str)) !== null) {
  try {
    const decomp = zlib.inflateSync(Buffer.from(m[1], 'latin1')).toString('latin1');
    if (decomp.includes('begincmap')) {
      // bfchar
      const charBlocks = decomp.match(/beginbfchar([\s\S]*?)endbfchar/g) || [];
      for (const block of charBlocks) {
        const bfcharRegex = /<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]+)>/g;
        let cm;
        while ((cm = bfcharRegex.exec(block)) !== null) {
          globalCmap[cm[1].toLowerCase()] = String.fromCharCode(parseInt(cm[2], 16));
        }
      }
      // bfrange
      const rangeBlocks = decomp.match(/beginbfrange([\s\S]*?)endbfrange/g) || [];
      for (const block of rangeBlocks) {
        const lines = block.split(/\r?\n/);
        for (const line of lines) {
          const arrMatch = line.match(/<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]+)>\s*\[(.*?)\]/);
          if (arrMatch) {
            const start = parseInt(arrMatch[1], 16);
            const targets = (arrMatch[3].match(/<([0-9A-Fa-f]+)>/g) || []).map(t => parseInt(t.slice(1, -1), 16));
            targets.forEach((tgt, idx) => {
              const hexCode = (start + idx).toString(16).padStart(4, '0').toLowerCase();
              globalCmap[hexCode] = String.fromCharCode(tgt);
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
              globalCmap[hexCode] = String.fromCharCode(target + (code - start));
            }
          }
        }
      }
    }
  } catch(e) {}
}

console.log('Total CMap entries parsed:', Object.keys(globalCmap).length);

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
            decoded += globalCmap[code] || '';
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
        decoded += globalCmap[code] || '';
      }
    }
  }
  return decoded;
}

// Decode Stream #1
const m1 = /stream\r?\n([\s\S]*?)\r?\nendstream/g.exec(str);
const decomp1 = zlib.inflateSync(Buffer.from(m1[1], 'latin1')).toString('latin1');
const fullDecoded1 = decodeStream(decomp1);

const loadIdx = fullDecoded1.indexOf('Load Structure');
console.log('--- FULL DECODED LOAD STRUCTURE IN STREAM #1 ---');
console.log(fullDecoded1.substring(loadIdx, loadIdx + 800));

const mgrIdx = fullDecoded1.indexOf('Sanjay Chawla');
console.log('--- FULL DECODED MANAGER IN STREAM #1 ---');
console.log(fullDecoded1.substring(mgrIdx - 100, mgrIdx + 300));
