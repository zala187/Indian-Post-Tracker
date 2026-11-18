const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const buf = fs.readFileSync(path.resolve('backend/data/evidence-closure-task25g/tata_quant_merger_notice.pdf'));
const str = buf.toString('latin1');

// Find all ToUnicode CMaps
const streamRegex = /<<([^>]*?)>>\s*stream\r?\n([\s\S]*?)\r?\nendstream/g;
let match;
let s = 0;
while ((match = streamRegex.exec(str)) !== null) {
  s++;
  const dict = match[1];
  const raw = Buffer.from(match[2], 'latin1');
  if (dict.includes('/ToUnicode') || raw.includes(Buffer.from('beginbfrange')) || raw.includes(Buffer.from('beginbfchar'))) {
    console.log(`Stream ${s} might be a CMap`);
  }
  if (dict.includes('/FlateDecode')) {
    try {
      const dec = zlib.inflateSync(raw).toString('latin1');
      if (dec.includes('beginbfrange') || dec.includes('beginbfchar')) {
        console.log(`Stream ${s} has CMap table!`);
        console.log(dec.substring(0, 1000));
      }
    } catch(e) {}
  }
}
