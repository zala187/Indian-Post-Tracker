const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const barodaPdf = path.resolve('backend/data/evidence-task6/baroda_large_midcap_sid.pdf');
const buf = fs.readFileSync(barodaPdf);
const str = buf.toString('latin1');

const streamRegex = /stream\r?\n([\s\S]*?)\r?\nendstream/g;
let m = streamRegex.exec(str);
let decomp = zlib.inflateSync(Buffer.from(m[1], 'latin1')).toString('latin1');

const idx = decomp.indexOf('365 days');
console.log(decomp.substring(idx - 600, idx + 800));
