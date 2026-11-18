const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const barodaPdf = path.resolve('backend/data/evidence-task6/baroda_large_midcap_sid.pdf');
const buf = fs.readFileSync(barodaPdf);
const str = buf.toString('latin1');

// Find all font objects with /ToUnicode <obj> 0 R
const fontToUnicodeMap = {}; // fontName -> cmap
const tuObjRegex = /(\d+)\s+0\s+obj[\s\S]*?begincmap([\s\S]*?)endcmap/g;
let m;
const cmapsByObjId = {};

while ((m = tuObjRegex.exec(str)) !== null) {
  const objId = m[1];
  const cmapText = m[2];
  const cmap = {};

  // bfchar
  const charBlocks = cmapText.match(/beginbfchar([\s\S]*?)endbfchar/g) || [];
  for (const block of charBlocks) {
    const bfcharRegex = /<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]+)>/g;
    let cm;
    while ((cm = bfcharRegex.exec(block)) !== null) {
      cmap[cm[1].toLowerCase()] = String.fromCharCode(parseInt(cm[2], 16));
    }
  }

  // bfrange
  const rangeBlocks = cmapText.match(/beginbfrange([\s\S]*?)endbfrange/g) || [];
  for (const block of rangeBlocks) {
    const lines = block.split(/\r?\n/);
    for (const line of lines) {
      const arrMatch = line.match(/<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]+)>\s*\[(.*?)\]/);
      if (arrMatch) {
        const start = parseInt(arrMatch[1], 16);
        const targets = (arrMatch[3].match(/<([0-9A-Fa-f]+)>/g) || []).map(t => parseInt(t.slice(1, -1), 16));
        targets.forEach((tgt, idx) => {
          const hexCode = (start + idx).toString(16).padStart(4, '0').toLowerCase();
          cmap[hexCode] = String.fromCharCode(tgt);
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
          cmap[hexCode] = String.fromCharCode(target + (code - start));
        }
      }
    }
  }
  cmapsByObjId[objId] = cmap;
}

// Also check compressed streams for ToUnicode
const streamObjRegex = /(\d+)\s+0\s+obj[\s\S]*?stream\r?\n([\s\S]*?)\r?\nendstream/g;
let sm;
while ((sm = streamObjRegex.exec(str)) !== null) {
  const objId = sm[1];
  try {
    const decomp = zlib.inflateSync(Buffer.from(sm[2], 'latin1')).toString('latin1');
    if (decomp.includes('begincmap')) {
      const cmap = {};
      const charBlocks = decomp.match(/beginbfchar([\s\S]*?)endbfchar/g) || [];
      for (const block of charBlocks) {
        const bfcharRegex = /<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]+)>/g;
        let cm;
        while ((cm = bfcharRegex.exec(block)) !== null) {
          cmap[cm[1].toLowerCase()] = String.fromCharCode(parseInt(cm[2], 16));
        }
      }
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
              cmap[hexCode] = String.fromCharCode(tgt);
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
              cmap[hexCode] = String.fromCharCode(target + (code - start));
            }
          }
        }
      }
      cmapsByObjId[objId] = cmap;
    }
  } catch(e) {}
}

console.log('CMaps discovered by ObjId:', Object.keys(cmapsByObjId));

// Merge all into unified CMap
const unifiedCmap = {};
for (const cid of Object.keys(cmapsByObjId)) {
  Object.assign(unifiedCmap, cmapsByObjId[cid]);
}
console.log('Total unique glyph mappings in unified CMap:', Object.keys(unifiedCmap).length);

function decodeBarodaStream(rawText) {
  let decoded = '';
  // Match font changes /F\d+, Tj, and TJ
  // Tokenize
  const tokenRegex = /(\/F\d+)\s+[\d\.]+\s+Tf|(?:\[(.*?)\]\s*TJ|\((.*?)\)\s*Tj|<([0-9A-Fa-f]+)>\s*Tj)/gs;
  let match;
  while ((match = tokenRegex.exec(rawText)) !== null) {
    if (match[2]) { // [ ... ] TJ
      const parts = match[2];
      const hexOrLitRegex = /<([0-9A-Fa-f]+)>|\((.*?)\)/g;
      let p;
      while ((p = hexOrLitRegex.exec(parts)) !== null) {
        if (p[1]) {
          const hex = p[1];
          for (let i = 0; i < hex.length; i += 4) {
            const code = hex.substring(i, i + 4).toLowerCase();
            decoded += unifiedCmap[code] || '';
          }
        } else if (p[2]) {
          decoded += p[2];
        }
      }
    } else if (match[3]) { // ( ... ) Tj
      decoded += match[3];
    } else if (match[4]) { // < ... > Tj
      const hex = match[4];
      for (let i = 0; i < hex.length; i += 4) {
        const code = hex.substring(i, i + 4).toLowerCase();
        decoded += unifiedCmap[code] || '';
      }
    }
  }
  return decoded;
}

const m1 = /stream\r?\n([\s\S]*?)\r?\nendstream/g.exec(str);
const decomp1 = zlib.inflateSync(Buffer.from(m1[1], 'latin1')).toString('latin1');
const fullDecoded = decodeBarodaStream(decomp1);

const lIdx = fullDecoded.indexOf('Exit Load:');
console.log('\n--- CLEAN DECODED EXIT LOAD IN STREAM #1 ---');
console.log(fullDecoded.substring(lIdx, lIdx + 450));
