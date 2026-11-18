const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const barodaPdf = path.resolve('backend/data/evidence-task6/baroda_large_midcap_sid.pdf');
const buf = fs.readFileSync(barodaPdf);
const str = buf.toString('latin1');

const streamRegex = /stream\r?\n([\s\S]*?)\r?\nendstream/g;
let m;
let sIdx = 0;
const allCmaps = {};

while ((m = streamRegex.exec(str)) !== null) {
  sIdx++;
  try {
    const decomp = zlib.inflateSync(Buffer.from(m[1], 'latin1')).toString('latin1');
    if (decomp.includes('begincmap')) {
      console.log(`Stream #${sIdx} has begincmap!`);
      const bfcharRegex = /<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]+)>/g;
      let match;
      while ((match = bfcharRegex.exec(decomp)) !== null) {
        allCmaps[match[1].toLowerCase()] = String.fromCharCode(parseInt(match[2], 16));
      }
      const bfrangeRegex = /<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]+)>/g;
      while ((match = bfrangeRegex.exec(decomp)) !== null) {
        const start = parseInt(match[1], 16);
        const end = parseInt(match[2], 16);
        const target = parseInt(match[3], 16);
        for (let code = start; code <= end; code++) {
          const hexCode = code.toString(16).padStart(4, '0').toLowerCase();
          allCmaps[hexCode] = String.fromCharCode(target + (code - start));
        }
      }
    }
  } catch(e) {}
}

console.log('Total CMap entries found across all decompressed streams:', Object.keys(allCmaps).length);

const hex = '037B0003002F0128000301B50176015D019A019000030102018C011E0003018C011E011A011E011E0175011E011A000301B501890003019A017D000303ED03EC04390003017D01280003019A015A011E0003';
let decoded = '';
for (let i = 0; i < hex.length; i += 4) {
  const code = hex.substring(i, i + 4).toLowerCase();
  decoded += allCmaps[code] || `[?${code}]`;
}
console.log('Decoded hex string:\n', decoded);
