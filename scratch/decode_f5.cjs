const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const barodaPdf = path.resolve('backend/data/evidence-task6/baroda_large_midcap_sid.pdf');
const buf = fs.readFileSync(barodaPdf);
const str = buf.toString('latin1');

// Find font F5
const f5Match = str.match(/\/F5\s+(\d+)\s+0\s+R/);
console.log('Font F5 ref:', f5Match ? f5Match[1] : 'not found');

if (f5Match) {
  const f5ObjRegex = new RegExp(`\\b${f5Match[1]}\\s+0\\s+obj([\\s\\S]*?)endobj`);
  const f5ObjMatch = str.match(f5ObjRegex);
  console.log('F5 obj text:', f5ObjMatch ? f5ObjMatch[1] : 'not found');
  const tuMatch = f5ObjMatch[1].match(/\/ToUnicode\s+(\d+)\s+0\s+R/);
  if (tuMatch) {
    console.log('ToUnicode obj ref:', tuMatch[1]);
    const tuObjRegex = new RegExp(`\\b${tuMatch[1]}\\s+0\\s+obj[\\s\\S]*?stream\\r?\\n([\\s\\S]*?)\\r?\\nendstream`);
    const tuObjMatch = str.match(tuObjRegex);
    if (tuObjMatch) {
      const cmapDecomp = zlib.inflateSync(Buffer.from(tuObjMatch[1], 'latin1')).toString('latin1');
      console.log('ToUnicode CMap snippet:\n', cmapDecomp.substring(0, 500));
      
      const f5Cmap = {};
      const bfcharRegex = /<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]+)>/g;
      let m;
      while ((m = bfcharRegex.exec(cmapDecomp)) !== null) {
        f5Cmap[m[1].toLowerCase()] = String.fromCharCode(parseInt(m[2], 16));
      }
      const bfrangeRegex = /<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]+)>/g;
      while ((m = bfrangeRegex.exec(cmapDecomp)) !== null) {
        const start = parseInt(m[1], 16);
        const end = parseInt(m[2], 16);
        const target = parseInt(m[3], 16);
        for (let code = start; code <= end; code++) {
          const hexCode = code.toString(16).padStart(4, '0').toLowerCase();
          f5Cmap[hexCode] = String.fromCharCode(target + (code - start));
        }
      }
      
      const hex = '037B0003002F0128000301B50176015D019A019000030102018C011E0003018C011E011A011E011E0175011E011A000301B501890003019A017D000303ED03EC04390003017D01280003019A015A011E0003';
      let decoded = '';
      for (let i = 0; i < hex.length; i += 4) {
        const code = hex.substring(i, i + 4).toLowerCase();
        decoded += f5Cmap[code] || `[?${code}]`;
      }
      console.log('\nDecoded with F5 CMap:\n', decoded);
    }
  }
}
