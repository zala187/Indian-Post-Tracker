const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const barodaPdf = path.resolve('backend/data/evidence-task6/baroda_large_midcap_sid.pdf');
const buf = fs.readFileSync(barodaPdf);
const str = buf.toString('latin1');

const tuObjRegex = new RegExp(`\\b4521\\s+0\\s+obj[\\s\\S]*?stream\\r?\\n([\\s\\S]*?)\\r?\\nendstream`);
const tuObjMatch = str.match(tuObjRegex);
const cmapDecomp = zlib.inflateSync(Buffer.from(tuObjMatch[1], 'latin1')).toString('latin1');

const f5Cmap = {};

// 1. bfchar
const bfcharRegex = /<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]+)>/g;
let m;
// exclude bfrange blocks when parsing bfchar
const charBlocks = cmapDecomp.match(/beginbfchar([\s\S]*?)endbfchar/g) || [];
for (const block of charBlocks) {
  let cm;
  while ((cm = bfcharRegex.exec(block)) !== null) {
    f5Cmap[cm[1].toLowerCase()] = String.fromCharCode(parseInt(cm[2], 16));
  }
}

// 2. bfrange with scalar: <start> <end> <target>
const rangeBlocks = cmapDecomp.match(/beginbfrange([\s\S]*?)endbfrange/g) || [];
for (const block of rangeBlocks) {
  // Check lines
  const lines = block.split(/\r?\n/);
  for (const line of lines) {
    // Array style: <start> <end> [ <t1> <t2> ... ]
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
    // Scalar style: <start> <end> <target>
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

const hex = '037B0003002F0128000301B50176015D019A019000030102018C011E0003018C011E011A011E011E0175011E011A000301B501890003019A017D000303ED03EC04390003017D01280003019A015A011E0003';
let decoded = '';
for (let i = 0; i < hex.length; i += 4) {
  const code = hex.substring(i, i + 4).toLowerCase();
  decoded += f5Cmap[code] || `[?${code}]`;
}
console.log('Decoded with full array CMap:\n', decoded);
