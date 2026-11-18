const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const buf = fs.readFileSync(path.resolve('backend/data/evidence-closure-task25g/tata_quant_merger_notice.pdf'));
const str = buf.toString('latin1');

const streamRegex = /<<([^>]*?)>>\s*stream\r?\n([\s\S]*?)\r?\nendstream/g;
let match;
let s = 0;
while ((match = streamRegex.exec(str)) !== null) {
  s++;
  if ([3, 6, 8].includes(s)) {
    const raw = Buffer.from(match[2], 'latin1');
    const dec = zlib.inflateSync(raw).toString('latin1');
    console.log(`=== Stream ${s} ===`);
    console.log(dec.substring(0, 1000));
  }
}
