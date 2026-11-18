const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

function inspectStream(f, sNum) {
  const buf = fs.readFileSync(path.resolve('backend/data/evidence-closure-task25g', f));
  const str = buf.toString('latin1');
  const streamRegex = /<<([^>]*?)>>\s*stream\r?\n([\s\S]*?)\r?\nendstream/g;
  let match;
  let s = 0;
  while ((match = streamRegex.exec(str)) !== null) {
    s++;
    if (s === sNum) {
      const raw = Buffer.from(match[2], 'latin1');
      const dec = zlib.inflateSync(raw).toString('latin1');
      console.log(`Stream ${s} of ${f} (length ${dec.length}):`);
      console.log('Sample from 0 to 1000:');
      console.log(dec.substring(0, 1000));
      break;
    }
  }
}

inspectStream('tata_quant_merger_notice.pdf', 2);
