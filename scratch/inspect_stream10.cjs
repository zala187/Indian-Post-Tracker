const fs = require('fs');
const zlib = require('zlib');

const buf = fs.readFileSync('backend/data/evidence-task6/tata_money_market_sid.pdf');
const str = buf.toString('latin1');
const streamRegex = /<<([^>]*?)>>\s*stream\r?\n([\s\S]*?)\r?\nendstream/g;
let match;
let s = 0;
while ((match = streamRegex.exec(str)) !== null) {
  s++;
  try {
    const dec = zlib.inflateSync(Buffer.from(match[2], 'latin1')).toString('latin1');
    if (dec.includes('TJ') && s === 10) {
      console.log(`Stream #${s} sample:`);
      console.log(dec.slice(0, 500));
      break;
    }
  } catch(e) {}
}
