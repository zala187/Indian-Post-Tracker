const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const dspPdfPath = path.resolve('backend/data/evidence-task6/dsp_liquid_sid.pdf');
const buf = fs.readFileSync(dspPdfPath);
const str = buf.toString('latin1');

const streamRegex = /stream\r?\n([\s\S]*?)\r?\nendstream/g;
let m;
let sIdx = 0;
let kunalFound = false;

while ((m = streamRegex.exec(str)) !== null) {
  sIdx++;
  let decomp = null;
  try {
    decomp = zlib.inflateSync(Buffer.from(m[1], 'latin1')).toString('latin1');
  } catch(e) {
    decomp = m[1];
  }
  if (decomp.toLowerCase().includes('khudania') || decomp.toLowerCase().includes('kunal')) {
    console.log(`Found 'kunal'/'khudania' in stream #${sIdx}!`);
    kunalFound = true;
    const idx = decomp.toLowerCase().indexOf('kunal');
    console.log(decomp.substring(Math.max(0, idx - 100), Math.min(decomp.length, idx + 200)));
  }
}

if (!kunalFound) {
  console.log("'Kunal Khudania' not found in any stream of this SID!");
}
