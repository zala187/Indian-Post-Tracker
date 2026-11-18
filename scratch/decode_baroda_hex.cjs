const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const barodaPdf = path.resolve('backend/data/evidence-task6/baroda_large_midcap_sid.pdf');
const buf = fs.readFileSync(barodaPdf);
const str = buf.toString('latin1');

// Extract all ToUnicode CMaps present in Baroda PDF (handles raw and compressed streams)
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
console.log('Total CMap entries found in Baroda:', Object.keys(allCmaps).length);

const hex = '037B0003002F0128000301B50176015D019A019000030102018C011E0003018C011E011A011E011E0175011E011A000301B501890003019A017D000303ED03EC04390003017D01280003019A015A011E0003';
let decoded = '';
for (let i = 0; i < hex.length; i += 4) {
  const code = hex.substring(i, i + 4).toLowerCase();
  decoded += allCmaps[code] || `[?${code}]`;
}
console.log('Decoded hex string:\n', decoded);
